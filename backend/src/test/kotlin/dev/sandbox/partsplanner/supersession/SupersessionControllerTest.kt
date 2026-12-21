package dev.sandbox.partsplanner.supersession

import dev.sandbox.partsplanner.AbstractRestTest
import org.hamcrest.Matchers.contains
import org.junit.jupiter.api.Test
import org.springframework.test.web.servlet.get
import java.time.LocalDate

class SupersessionControllerTest : AbstractRestTest() {
    @Test
    fun `lists the stored links with SKUs, ordered by old SKU and start date`() {
        val a = testData.part(sku = "BLT-A")
        val b = testData.part(sku = "BLT-B")
        val c = testData.part(sku = "BLT-C")
        testData.supersession(b, c, startDate = LocalDate.of(2026, 2, 1), oldQuantity = 2, newQuantity = 1)
        testData.supersession(a, c, startDate = LocalDate.of(2026, 3, 1))
        testData.supersession(a, b, startDate = LocalDate.of(2026, 1, 1), type = SupersessionType.INFORMATIONAL)

        mockMvc.get("/rest-api/supersessions").andExpect {
            status { isOk() }
            jsonPath("$.totalElements") { value(3) }
            jsonPath("$.content[*].oldSku") { value(contains("BLT-A", "BLT-A", "BLT-B")) }
            jsonPath("$.content[*].newSku") { value(contains("BLT-B", "BLT-C", "BLT-C")) }
            jsonPath("$.content[0].type") { value("INFORMATIONAL") }
            jsonPath("$.content[0].startDate") { value("2026-01-01") }
            jsonPath("$.content[2].oldQuantity") { value(2) }
            jsonPath("$.content[2].newQuantity") { value(1) }
        }
    }

    @Test
    fun `returns links as stored, including future ones and loops`() {
        val a = testData.part(sku = "BLT-A")
        val b = testData.part(sku = "BLT-B")
        testData.supersession(a, b, startDate = LocalDate.now().plusDays(30))
        testData.supersession(b, a)

        mockMvc.get("/rest-api/supersessions").andExpect {
            status { isOk() }
            jsonPath("$.totalElements") { value(2) }
        }
    }

    @Test
    fun `pages the links and ignores a requested sort`() {
        val parts = (1..3).map { testData.part(sku = "BRG-$it") }
        testData.supersession(parts[0], parts[1])
        testData.supersession(parts[1], parts[2])

        mockMvc
            .get("/rest-api/supersessions") {
                param("page", "1")
                param("size", "1")
                param("sort", "bogus,desc")
            }.andExpect {
                status { isOk() }
                jsonPath("$.totalElements") { value(2) }
                jsonPath("$.totalPages") { value(2) }
                jsonPath("$.content[0].oldSku") { value("BRG-2") }
            }
    }

    @Test
    fun `returns an empty page when there are no links`() {
        mockMvc.get("/rest-api/supersessions").andExpect {
            status { isOk() }
            jsonPath("$.totalElements") { value(0) }
            jsonPath("$.content") { isEmpty() }
        }
    }
}
