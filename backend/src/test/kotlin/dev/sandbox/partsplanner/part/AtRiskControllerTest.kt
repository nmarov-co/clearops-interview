package dev.sandbox.partsplanner.part

import dev.sandbox.partsplanner.AbstractRestTest
import org.hamcrest.Matchers.contains
import org.hamcrest.Matchers.hasSize
import org.junit.jupiter.api.Test
import org.springframework.test.web.servlet.get
import java.time.LocalDate

class AtRiskControllerTest : AbstractRestTest() {
    @Test
    fun `lists at-risk parts with the default horizon, most urgent first`() {
        testData.part(sku = "URG-1", onHand = 0)
        testData.part(sku = "SLOW-1", onHand = 2, demand = mapOf(LocalDate.now().minusDays(1) to 60))

        mockMvc.get("/rest-api/parts/at-risk").andExpect {
            status { isOk() }
            jsonPath("$.totalElements") { value(2) }
            jsonPath("$.content[*].sku") { value(contains("URG-1", "SLOW-1")) }
            jsonPath("$.content[0].daysRemaining") { value(0) }
            jsonPath("$.content[1].avgDailyDemand") { value(2.0) }
            jsonPath("$.content[1].daysRemaining") { value(1) }
            jsonPath("$.content[1].horizonDays") { value(14) }
        }
    }

    @Test
    fun `honours the requested horizon`() {
        testData.part(sku = "MED-1", onHand = 5, demand = mapOf(LocalDate.now().minusDays(1) to 30))

        mockMvc.get("/rest-api/parts/at-risk") { param("days", "3") }.andExpect {
            status { isOk() }
            jsonPath("$.totalElements") { value(0) }
            jsonPath("$.content", hasSize<Any>(0))
        }
        mockMvc.get("/rest-api/parts/at-risk") { param("days", "5") }.andExpect {
            status { isOk() }
            jsonPath("$.content[*].sku") { value(contains("MED-1")) }
            jsonPath("$.content[0].daysRemaining") { value(5) }
            jsonPath("$.content[0].horizonDays") { value(5) }
        }
    }

    @Test
    fun `rejects a horizon outside the allowed range`() {
        listOf("0", "999", "abc").forEach { days ->
            mockMvc.get("/rest-api/parts/at-risk") { param("days", days) }.andExpect {
                status { isBadRequest() }
                jsonPath("$.status") { value(400) }
                jsonPath("$.path") { value("/rest-api/parts/at-risk") }
            }
        }
    }

    @Test
    fun `rolls superseded parts up into the successor`() {
        val oldPart = testData.part(sku = "OLD-1", onHand = 4, demand = mapOf(LocalDate.now().minusDays(1) to 30))
        val newPart = testData.part(sku = "NEW-2", onHand = 0)
        testData.supersession(oldPart, newPart, oldQuantity = 1, newQuantity = 2)

        mockMvc.get("/rest-api/parts/at-risk").andExpect {
            status { isOk() }
            jsonPath("$.totalElements") { value(1) }
            jsonPath("$.content[0].sku") { value("NEW-2") }
            jsonPath("$.content[0].onHand") { value(8.0) }
            jsonPath("$.content[0].avgDailyDemand") { value(2.0) }
            jsonPath("$.content[0].daysRemaining") { value(4) }
        }
    }

    @Test
    fun `pages the urgency-ordered result`() {
        testData.part(sku = "URG-1", onHand = 0)
        testData.part(sku = "EAG-2", onHand = 2, demand = mapOf(LocalDate.now().minusDays(1) to 60))
        testData.part(sku = "SLOW-3", onHand = 3, demand = mapOf(LocalDate.now().minusDays(1) to 30))

        mockMvc
            .get("/rest-api/parts/at-risk") {
                param("page", "0")
                param("size", "2")
            }.andExpect {
                status { isOk() }
                jsonPath("$.content[*].sku") { value(contains("URG-1", "EAG-2")) }
                jsonPath("$.totalElements") { value(3) }
                jsonPath("$.totalPages") { value(2) }
            }
        mockMvc
            .get("/rest-api/parts/at-risk") {
                param("page", "1")
                param("size", "2")
            }.andExpect {
                status { isOk() }
                jsonPath("$.content[*].sku") { value(contains("SLOW-3")) }
            }
    }

    @Test
    fun `returns an empty page when nothing is at risk`() {
        testData.part(sku = "CALM-1", onHand = 100)

        mockMvc.get("/rest-api/parts/at-risk").andExpect {
            status { isOk() }
            jsonPath("$.totalElements") { value(0) }
            jsonPath("$.content", hasSize<Any>(0))
        }
    }
}
