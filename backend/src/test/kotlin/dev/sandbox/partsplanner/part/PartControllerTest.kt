package dev.sandbox.partsplanner.part

import dev.sandbox.partsplanner.AbstractRestTest
import org.hamcrest.Matchers.contains
import org.hamcrest.Matchers.hasSize
import org.junit.jupiter.api.Test
import org.springframework.test.web.servlet.get
import java.time.LocalDate

class PartControllerTest : AbstractRestTest() {
    @Test
    fun `lists parts sorted by SKU with stock`() {
        testData.part(sku = "BLT-2", name = "Fan belt", category = "belts", onHand = 4, onOrder = 20)
        testData.part(sku = "BLT-1", name = "Drive belt", category = "belts", onHand = -2)
        testData.part(sku = "FLT-1", name = "Oil filter", category = "filters", onHand = null)

        mockMvc.get("/rest-api/parts").andExpect {
            status { isOk() }
            jsonPath("$.totalElements") { value(3) }
            jsonPath("$.page") { value(0) }
            jsonPath("$.content[*].sku") { value(contains("BLT-1", "BLT-2", "FLT-1")) }
            jsonPath("$.content[0].onHand") { value(-2) }
            jsonPath("$.content[1].onOrder") { value(20) }
            jsonPath("$.content[2].onHand") { value(0) }
        }
    }

    @Test
    fun `filters by search term on SKU and name, case-insensitive`() {
        testData.part(sku = "FLT-1", name = "Oil filter")
        testData.part(sku = "FLT-2", name = "Air filter")
        testData.part(sku = "OIL-9", name = "Cap")

        mockMvc.get("/rest-api/parts") { param("search", "OIL") }.andExpect {
            status { isOk() }
            jsonPath("$.content[*].sku") { value(contains("FLT-1", "OIL-9")) }
        }
    }

    @Test
    fun `filters by category`() {
        testData.part(sku = "FLT-1", category = "filters")
        testData.part(sku = "SEL-1", category = "seals")

        mockMvc.get("/rest-api/parts") { param("category", "seals") }.andExpect {
            status { isOk() }
            jsonPath("$.content[*].sku") { value(contains("SEL-1")) }
            jsonPath("$.totalElements") { value(1) }
        }
    }

    @Test
    fun `pages and sorts descending`() {
        (1..5).forEach { testData.part(sku = "BRG-$it", onHand = it * 10) }

        mockMvc
            .get("/rest-api/parts") {
                param("page", "1")
                param("size", "2")
                param("sort", "onHand,desc")
            }.andExpect {
                status { isOk() }
                jsonPath("$.content[*].sku") { value(contains("BRG-3", "BRG-2")) }
                jsonPath("$.totalElements") { value(5) }
                jsonPath("$.totalPages") { value(3) }
                jsonPath("$.size") { value(2) }
            }
    }

    @Test
    fun `rejects an unknown sort property`() {
        mockMvc.get("/rest-api/parts") { param("sort", "price,asc") }.andExpect {
            status { isBadRequest() }
            jsonPath("$.status") { value(400) }
            jsonPath("$.path") { value("/rest-api/parts") }
        }
    }

    @Test
    fun `lists distinct categories`() {
        testData.part(category = "seals")
        testData.part(category = "belts")
        testData.part(category = "seals")

        mockMvc.get("/rest-api/categories").andExpect {
            status { isOk() }
            jsonPath("$.data") { value(contains("belts", "seals")) }
        }
    }

    @Test
    fun `returns 404 in the error format for an unknown part`() {
        mockMvc.get("/rest-api/parts/12345").andExpect {
            status { isNotFound() }
            jsonPath("$.status") { value(404) }
            jsonPath("$.error") { value("Not Found") }
            jsonPath("$.message") { value("Part 12345 not found") }
        }
    }

    @Test
    fun `returns part detail with demand of the last 30 days`() {
        val today = LocalDate.now()
        val part =
            testData.part(
                sku = "LGT-1",
                onHand = 3,
                onOrder = 12,
                onOrderEta = today.plusDays(5),
                demand =
                mapOf(
                    today.minusDays(45) to 9,
                    today.minusDays(14) to 2,
                    today.minusDays(1) to 5,
                ),
            )

        mockMvc.get("/rest-api/parts/${part.id}").andExpect {
            status { isOk() }
            jsonPath("$.data.sku") { value("LGT-1") }
            jsonPath("$.data.onOrderEta") { value(today.plusDays(5).toString()) }
            jsonPath("$.data.recentDemand", hasSize<Any>(2))
            jsonPath("$.data.recentDemand[0].day") { value(today.minusDays(14).toString()) }
            jsonPath("$.data.recentDemand[1].quantity") { value(5) }
        }
    }
}
