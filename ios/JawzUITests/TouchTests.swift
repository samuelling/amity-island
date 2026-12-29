import XCTest

/// Real fingers on a simulated iPhone. The page was written with emulated touches; this asks whether UIKit, the keyboard, the web view and
/// the edges of the screen let the same strokes through, and whether she is still there after the app was closed.
final class TouchTests: XCTestCase {
    private struct State: Decodable { var sec: String; var shut: Bool; var pet: String; var fed: Int; var az, dist, t: Double; var sound: String; var clock: Double; var nudge: Bool; var w, h, y: Double; var log: Int; var last: String?; var game: String; var leg: Int; var push: Bool; var film: String; var want, sign: Bool; var her: [Double] }
    private let app = XCUIApplication()
    private var springboard: XCUIApplication { XCUIApplication(bundleIdentifier: "com.apple.springboard") }

    private func now() -> State? { try? JSONDecoder().decode(State.self, from: Data(app.staticTexts["state"].firstMatch.label.utf8)) }
    private func at(_ x: Double, _ y: Double) -> XCUICoordinate { app.coordinate(withNormalizedOffset: CGVector(dx: x, dy: y)) }
    @discardableResult private func until(_ secs: Double, _ what: String, _ test: (State) -> Bool) -> State? {
        let end = Date() + secs
        while Date() < end { if let s = now(), test(s) { return s }; usleep(100_000) }
        XCTFail("\(what): waited \(secs) s, and it is \(app.staticTexts["state"].firstMatch.label)"); return nil
    }
    private func picture(_ name: String) { let a = XCTAttachment(screenshot: app.screenshot()); a.name = name; a.lifetime = .keepAlways; add(a) }
    // what can be on or off is a switch to iOS, and a word of the row says how it stands with it as well: "Play: a barrel to try"
    private func press(_ name: String, _ secs: Double = 10) {
        let web = app.webViews, ways = [web.buttons[name].firstMatch, web.switches[name].firstMatch, web.buttons.matching(NSPredicate(format: "label BEGINSWITH %@", name + ": ")).firstMatch], end = Date() + secs
        while Date() < end { for b in ways where b.exists && b.isHittable { b.tap(); return }; usleep(200_000) }
        XCTFail("no button \(name)")
    }

    // a finger on the field until the keyboard is up. A slow simulator loses a touch now and then, so the log says how many it took
    @discardableResult private func keyboard(_ field: XCUIElement) -> Bool {
        for n in 1 ... 4 {
            field.coordinate(withNormalizedOffset: CGVector(dx: 0.4, dy: 0.5)).tap()
            if app.keyboards.firstMatch.waitForExistence(timeout: 6) { print("KEYBOARD after touch", n); sleep(1); return true }
        }
        XCTFail("no keyboard after four touches on the field"); return false
    }

    // a keyboard that is used for the first time gives a lesson about sliding fingers, which takes the next touch for itself, and a slow
    // simulator may lose what is typed while the keyboard is still on its way up
    private func meet() {
        let field = app.webViews.textFields.firstMatch
        func written(_ secs: Double) -> Bool { let end = Date() + secs; repeat { if (field.value as? String ?? "").contains("Ida") { return true }; usleep(200_000) } while Date() < end; return false }
        for _ in 0 ..< 3 {
            let lesson = app.buttons["Continue"].firstMatch; if lesson.exists && lesson.isHittable { lesson.tap(); sleep(1) }
            if !written(4), keyboard(field) { app.typeText("Ida"); sleep(1) }
            press("Meet the pup")
            let end = Date() + 6; while Date() < end { if now()?.pet == "Ida" { return }; usleep(100_000) }
        }
    }

    /// The device on its side and back: the tank fills whatever shape there is, and she stays in it.
    func testTurning() throws {
        continueAfterFailure = true
        XCUIDevice.shared.orientation = .portrait
        app.launchArguments = ["-Trace", "YES", "-Fresh", "YES"]
        app.launch()
        until(180, "the first page") { $0.sec == "adopt" && $0.h > $0.w }; sleep(2)
        XCUIDevice.shared.orientation = .landscapeLeft
        until(15, "it lies on its side") { $0.w > $0.h }; sleep(4); picture("first page, on its side")
        let field = app.webViews.textFields.firstMatch; if field.waitForExistence(timeout: 5), keyboard(field) { app.typeText("Ida"); sleep(1); picture("keyboard, on its side") }
        meet()
        until(12, "she has a name") { $0.pet == "Ida" }
        until(30, "the film is offered") { $0.film == "offer" }; sleep(2); picture("the offer, on its side")
        press("Not now"); until(6, "not now") { $0.film == "" }; sleep(4); picture("the pup, on its side")
        if now()?.shut == true { press("Feed") }
        until(5, "Feed opens") { !$0.shut }; sleep(1); picture("feed, on its side")
        XCUIDevice.shared.orientation = .portrait
        until(15, "it stands up again") { $0.h > $0.w }; sleep(4); picture("upright again")
        XCTAssertEqual(now()?.log, 0, "the page logged errors: \(now()?.last ?? "")")
    }

    func testFingers() throws {
        continueAfterFailure = true
        app.launchArguments = ["-Trace", "YES", "-Fresh", "YES"]
        app.launch()
        until(180, "the first page") { $0.sec == "adopt" }; sleep(3)
        picture("first page")

        // naming her, with the keyboard up
        let field = app.webViews.textFields.firstMatch
        XCTAssertTrue(field.waitForExistence(timeout: 10), "no field for a name")
        let up = keyboard(field)
        picture("keyboard")
        XCTAssertEqual(now()?.y ?? -1, 0, "the keyboard pushed the page away")
        if up { app.typeText("Ida") }
        meet()
        until(12, "she has a name") { $0.pet == "Ida" }
        until(12, "sound comes on by itself") { $0.sound == "running" }

        // the welcome film comes up by itself: into it, a finger on the shark, and out of it again
        until(30, "the film is offered") { $0.film == "offer" }; sleep(1); picture("the offer")
        press("Start the film"); until(90, "Miss Herring says hello") { $0.film == "hello" }; sleep(1); picture("hello")
        until(90, "she asks for a touch") { $0.film != "hello" && $0.want }; sleep(1); picture("a little tap")
        for n in 1 ... 6 { if let q = now(), q.want, q.her.count == 2 { at(q.her[0], q.her[1]).tap(); print("TAP", n, "at", q.her) } else { break }; sleep(1) }
        until(30, "the shark has felt it") { ["touched", "moods", "same"].contains($0.film) }; sleep(1); picture("touched")
        press("Skip"); until(10, "out of the film") { $0.film == "" }
        sleep(5); picture("the pup")

        // a finger across the water turns the view, two of them go closer
        // (a simulator that is behind with everything loses one now and then)
        let a = now()!
        var turned: Double?
        for n in 1 ... 3 where turned == nil {
            at(0.7, 0.45).press(forDuration: 0.05, thenDragTo: at(0.3, 0.45), withVelocity: .default, thenHoldForDuration: 0.1)
            let end = Date() + 6; while Date() < end, turned == nil { if let s = now(), abs(s.az - a.az) > 0.2 { turned = s.az } else { usleep(100_000) } }
            print("DRAG", n, a.az, "->", turned ?? -1)
        }
        XCTAssertNotNil(turned, "a drag does not turn the view")
        let c = now()!
        app.webViews.firstMatch.pinch(withScale: 1.8, velocity: 1.5)
        let d = until(6, "a pinch goes closer") { $0.dist < c.dist * 0.85 }
        print("PINCH", c.dist, "->", d?.dist ?? -1)

        // the menus: open by a touch, closed by a flick down
        if now()?.shut == true { press("Feed") }
        until(5, "Feed opens") { !$0.shut && $0.sec == "feed" }
        sleep(1); picture("feed")
        at(0.5, 0.80).press(forDuration: 0.02, thenDragTo: at(0.5, 0.95), withVelocity: .fast, thenHoldForDuration: 0)
        until(5, "a flick down closes it") { $0.shut }

        // the rest, behind three dots: notifications, which iOS asks about, and a picture to keep
        press("More"); sleep(1); picture("more")
        press("Notifications"); sleep(2)
        let on = app.webViews.switches["Notifications"].firstMatch
        XCTAssertTrue(on.waitForExistence(timeout: 10), "no switch for notifications"); on.tap()
        let allow = springboard.buttons["Allow"].firstMatch
        // a slow simulator loses a touch now and then. The second try goes to the place itself: while iOS gets its question ready, a new iOS 27 simulator cannot say whether the switch can be touched, and calls that a failure
        let asked = Date(); for _ in 0 ..< 3 where !allow.waitForExistence(timeout: 25) { if on.exists { on.coordinate(withNormalizedOffset: CGVector(dx: 0.9, dy: 0.5)).tap() } }
        XCTAssertTrue(allow.waitForExistence(timeout: 600), "iOS did not ask about notifications"); print("ASKED after", Int(Date().timeIntervalSince(asked)), "s")     // at once, but not in the first minutes of a new iOS 27 simulator: its home screen then leaves everyone waiting, Apple's own apps too
        picture("asked"); if allow.exists { allow.tap() }
        until(8, "notifications are on") { $0.nudge }
        sleep(3); picture("notifications"); press("Close"); sleep(1)
        press("More"); press("Postcard"); _ = app.webViews.buttons["Send"].firstMatch.waitForExistence(timeout: 20); sleep(1); picture("postcard"); press("Send")
        let sheet = app.otherElements["ActivityListView"].firstMatch
        XCTAssertTrue(sheet.waitForExistence(timeout: 20) || app.navigationBars.firstMatch.exists, "no share sheet")
        _ = app.cells.firstMatch.waitForExistence(timeout: 20); sleep(1); picture("share")
        let ways = [sheet.buttons["Close"].firstMatch, app.navigationBars.buttons["Close"].firstMatch]
        // Half high, it goes with a flick down from its head, which on iOS 27 may make it as high as the screen instead: then there is a cross in the corner, whether or not it can be found by name.
        // Never a finger in the middle of it: that is where "Save to Files" is
        for n in 0 ..< 8 where sheet.exists || n == 0 {
            if let b = ways.first(where: { $0.exists && $0.isHittable }) { b.tap() } else if sheet.exists, sheet.frame.minY < 160 { at(0.90, 0.107).tap() } else {
                let head = sheet.exists ? min(0.9, (sheet.frame.minY + 26) / max(1, app.frame.height)) : 0.62; at(0.5, head).press(forDuration: 0.05, thenDragTo: at(0.5, 0.99), withVelocity: .fast, thenHoldForDuration: 0)
            }
            sleep(2); print("SHEET", n, sheet.exists ? "\(sheet.frame)" : "gone")
        }
        // what cannot be closed is left behind: the rest is about something else
        if sheet.exists || !app.webViews.buttons["Close"].firstMatch.waitForExistence(timeout: 5) { print("SHEET would not close, so the app starts again"); app.terminate(); app.launchArguments = ["-Trace", "YES"]; app.launch(); until(180, "she is there again after the sheet") { $0.pet == "Ida" && $0.sec != "adopt" }; sleep(3) } else {
            press("Close"); sleep(1)
        }

        // a race: one thumb steers, and a second finger on the glass is a sprint. Then the leap: hold the board, and let go
        if now()?.shut == true { press("Play") } else if now()?.sec != "play" { press("Play") }
        until(5, "Play opens") { !$0.shut && $0.sec == "play" }; press("Race"); until(6, "the race is on") { $0.game == "race" }; sleep(2); picture("race")
        let sprint = app.webViews.firstMatch.coordinate(withNormalizedOffset: CGVector(dx: 0.84, dy: 0.88)); sprint.press(forDuration: 2.5)
        at(0.30, 0.70).press(forDuration: 0.1, thenDragTo: at(0.34, 0.68), withVelocity: .slow, thenHoldForDuration: 3); picture("racing"); print("RACE at hoop", now()?.leg ?? -1)
        press("Stop"); until(6, "the race is over") { $0.game == "" }; sleep(1)
        if now()?.shut == true { press("Play") }; press("Big leap"); until(6, "the leap is on") { $0.game == "leap" }; sleep(2); picture("leap")
        at(0.5, 0.72).press(forDuration: 7); until(60, "she has leapt") { $0.game == "leap over" }; sleep(1); picture("leapt"); press("Done"); until(6, "back to the tank") { $0.game == "" }; sleep(2)

        // away and back, and then closed altogether: she is still there
        let e = now()!
        XCUIDevice.shared.press(.home); sleep(3); app.activate()
        until(20, "it goes on after coming back") { $0.t > e.t + 0.5 }
        until(8, "sound after coming back") { $0.sound == "running" }
        // running is what it says of itself; whether anything is heard shows in its clock. A simulator without a sound card has none that runs
        let c0 = now()?.clock ?? 0; sleep(3); let hears = (now()?.clock ?? 0) > c0 + 1; print("CLOCK of the sound", hears ? "runs" : "does not run on this machine")
        if hears {
            for n in 1 ... 3 {
                XCUIDevice.shared.press(.home); sleep(2); app.activate(); sleep(1)
                let c = now()?.clock ?? 0; until(10, "the sound goes on after coming back, time \(n)") { $0.sound == "running" && ($0.clock > c + 1 || $0.clock < c) }
            }
        }
        XCTAssertEqual(now()?.log, 0, "the page logged errors: \(now()?.last ?? "")")
        XCUIDevice.shared.press(.home); sleep(2); app.terminate()
        app.launchArguments = ["-Trace", "YES", "-Do", "const o = app.care.tour; await new Promise(r => setTimeout(r, 9000)); o.film = function* () { this.stamps = 5; yield* this.finale(); }; o.start()"]
        app.launch()
        let f = until(180, "she is there again") { $0.pet == "Ida" && $0.sec != "adopt" }
        XCTAssertTrue(f?.nudge == true, "it forgot that notifications are on")
        sleep(4); picture("back again")

        // the last part of the film, with a finger for a pen
        until(90, "the license lies there to be signed") { $0.sign }; sleep(2); picture("sign here")
        for n in 1 ... 4 { if now()?.sign == true { at(0.18, 0.37).press(forDuration: 0.05, thenDragTo: at(0.80, 0.35), withVelocity: .slow, thenHoldForDuration: 0.1); print("SIGNED", n) } else { break }; sleep(3) }
        until(30, "it is signed") { $0.film == "safe" }; sleep(1); picture("signed")
        until(120, "the end") { $0.film == "the end" }; sleep(2); picture("the end")
        press("On to Ida"); until(15, "back to her") { $0.film == "" }; sleep(2); picture("after the film")

        // closed and opened once more: the license is still there, so nobody offers the film again
        XCUIDevice.shared.press(.home); sleep(2); app.terminate(); app.launchArguments = ["-Trace", "YES"]; app.launch()
        until(180, "she is there once more") { $0.pet == "Ida" && $0.sec != "adopt" }; sleep(14); XCTAssertEqual(now()?.film, "", "the film is offered to somebody who has a license"); picture("once more")
        XCTAssertEqual(now()?.log, 0, "the film logged errors: \(now()?.last ?? "")")
        print("END", app.staticTexts["state"].firstMatch.label)
    }
}
