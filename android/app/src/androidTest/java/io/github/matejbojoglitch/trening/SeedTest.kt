package io.github.matejbojoglitch.trening

import androidx.health.connect.client.HealthConnectClient
import androidx.health.connect.client.records.*
import androidx.health.connect.client.records.metadata.Metadata
import androidx.health.connect.client.units.*
import androidx.test.platform.app.InstrumentationRegistry
import java.time.*
import kotlinx.coroutines.runBlocking
import org.junit.Assert.assertEquals
import org.junit.Test

/** V Health Connect zapiše včerajšnji trening, spanec in dnevne podatke, kot bi jih poslala ura. */
class SeedTest {
    @Test fun seed() = runBlocking {
        val ins = InstrumentationRegistry.getInstrumentation()
        val ctx = ins.targetContext
        val wanted = ctx.packageManager.getPackageInfo(ctx.packageName, android.content.pm.PackageManager.GET_PERMISSIONS).requestedPermissions!!
            .filter { it.startsWith("android.permission.health.") }
        fun grant() = wanted.forEach { p -> runCatching { ins.uiAutomation.grantRuntimePermission(ctx.packageName, p) }.onFailure { println("brez dovoljenja: " + p) } }
        grant()
        val zone = ZoneId.systemDefault()
        val day = LocalDate.now(zone).minusDays(1)
        fun at(h: Int, m: Int = 0): Instant = day.atTime(h, m).atZone(zone).toInstant()
        val off = zone.rules.getOffset(at(12))
        val meta = Metadata.manualEntry()
        val sleepStart = at(0).minus(Duration.ofMinutes(60))
        val old = LocalDate.now(zone).minusDays(200).atTime(10, 0).atZone(zone)
        val list = listOf(
            ExerciseSessionRecord(startTime = old.toInstant(), startZoneOffset = old.offset, endTime = old.plusHours(1).toInstant(), endZoneOffset = old.offset, metadata = meta, exerciseType = ExerciseSessionRecord.EXERCISE_TYPE_HIKING),
            ActiveCaloriesBurnedRecord(startTime = old.toInstant(), startZoneOffset = old.offset, endTime = old.plusHours(1).toInstant(), endZoneOffset = old.offset, energy = Energy.kilocalories(333.0), metadata = meta),
            ExerciseSessionRecord(startTime = at(17), startZoneOffset = off, endTime = at(18), endZoneOffset = off, metadata = meta, exerciseType = ExerciseSessionRecord.EXERCISE_TYPE_STRENGTH_TRAINING),
            ExerciseSessionRecord(startTime = at(8), startZoneOffset = off, endTime = at(8, 30), endZoneOffset = off, metadata = meta, exerciseType = ExerciseSessionRecord.EXERCISE_TYPE_RUNNING),
            HeartRateRecord(startTime = at(17), startZoneOffset = off, endTime = at(18), endZoneOffset = off, metadata = meta,
                samples = listOf(HeartRateRecord.Sample(at(17, 10), 100), HeartRateRecord.Sample(at(17, 30), 140), HeartRateRecord.Sample(at(17, 50), 120))),
            ActiveCaloriesBurnedRecord(startTime = at(17), startZoneOffset = off, endTime = at(18), endZoneOffset = off, energy = Energy.kilocalories(410.0), metadata = meta),
            DistanceRecord(startTime = at(8), startZoneOffset = off, endTime = at(8, 30), endZoneOffset = off, distance = Length.meters(5230.0), metadata = meta),
            StepsRecord(startTime = at(8), startZoneOffset = off, endTime = at(8, 30), endZoneOffset = off, count = 8432, metadata = meta),
            WeightRecord(time = at(7), zoneOffset = off, weight = Mass.kilograms(82.4), metadata = meta),
            RestingHeartRateRecord(time = at(6), zoneOffset = off, beatsPerMinute = 52, metadata = meta),
            SleepSessionRecord(startTime = sleepStart, startZoneOffset = off, endTime = at(6), endZoneOffset = off, metadata = meta, stages = listOf(
                SleepSessionRecord.Stage(sleepStart, at(2), SleepSessionRecord.STAGE_TYPE_LIGHT),
                SleepSessionRecord.Stage(at(2), at(4), SleepSessionRecord.STAGE_TYPE_DEEP),
                SleepSessionRecord.Stage(at(4), at(4, 30), SleepSessionRecord.STAGE_TYPE_AWAKE),
                SleepSessionRecord.Stage(at(4, 30), at(6), SleepSessionRecord.STAGE_TYPE_REM))))
        // Takoj po zagonu telefona dovoljenja lahko začnejo veljati z zamikom; zavrnjen vnos ne zapiše ničesar.
        val client = HealthConnectClient.getOrCreate(ctx)
        val until = System.currentTimeMillis() + 90_000
        var saved = -1
        while (saved < 0) {
            try {
                saved = client.insertRecords(list).recordIdsList.size
            } catch (e: SecurityException) {
                if (System.currentTimeMillis() > until) throw e
                println("Health Connect še ni pripravljen: " + e.message)
                kotlinx.coroutines.delay(3000)
                grant()
            }
        }
        assertEquals(list.size, saved)
    }
}
