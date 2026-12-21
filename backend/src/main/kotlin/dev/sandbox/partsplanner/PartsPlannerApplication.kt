package dev.sandbox.partsplanner

import org.springframework.boot.autoconfigure.SpringBootApplication
import org.springframework.boot.runApplication

@SpringBootApplication
class PartsPlannerApplication

fun main(args: Array<String>) {
    runApplication<PartsPlannerApplication>(*args)
}
