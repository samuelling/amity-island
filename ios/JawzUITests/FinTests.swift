import XCTest

/// The fin on the home screen, put there the way anybody would. What iOS calls its buttons changes from year to year, so this one says how far it got,
/// takes pictures, and fails only if the app is not among the widgets at all.
final class FinTests: XCTestCase {
    private let board = XCUIApplication(bundleIdentifier: "com.apple.springboard")
    private func picture(_ name: String) { let a = XCTAttachment(screenshot: XCUIScreen.main.screenshot()); a.name = name; a.lifetime = .keepAlways; add(a) }
    private func tap(_ ways: [XCUIElement], _ secs: Double = 6) -> Bool {
        let end = Date() + secs
        while Date() < end { for w in ways where w.exists && w.isHittable { w.tap(); return true }; usleep(250_000) }
        return false
    }
    private func has(_ q: XCUIElementQuery, _ part: String) -> XCUIElement { q.matching(NSPredicate(format: "label CONTAINS[c] %@", part)).firstMatch }

    func testFin() throws {
        let app = XCUIApplication(); app.launchArguments = ["-Do", "if(!app.care.pet)app.care.adopt('Ida','f',3);await new Promise(r=>setTimeout(r,1500));app.down()"]
        app.launch(); sleep(25); picture("0-app")
        XCUIDevice.shared.press(.home); sleep(2)
        board.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.66)).press(forDuration: 2.2); sleep(1); picture("1-held")
        let edit = tap([board.buttons["Edit"].firstMatch, board.buttons["Add Widget"].firstMatch]), add = tap([board.buttons["Add Widget"].firstMatch, has(board.buttons, "Add Widget")])
        sleep(2); picture("2-gallery"); print("FIN: edit", edit, "add", add)
        let field = board.searchFields.firstMatch.exists ? board.searchFields.firstMatch : board.textFields.firstMatch
        if field.waitForExistence(timeout: 8) { field.tap(); sleep(1); field.typeText("Amity"); sleep(3) }
        picture("3-searched")
        let found = [board.cells.matching(NSPredicate(format: "label CONTAINS[c] 'Amity'")).firstMatch, has(board.buttons, "Amity Island"), has(board.staticTexts, "Amity Island"), has(board.otherElements, "Amity Island")]
        let there = tap(found, 12); sleep(3); picture("4-sizes"); print("FIN: among the widgets", there)
        for n in 0 ..< 2 { if n > 0 { board.swipeLeft(); sleep(2) }; picture("5-size-\(n)") }
        let put = tap([has(board.buttons, "Add Widget"), board.buttons["Add Widget"].firstMatch]); sleep(3); picture("6-put"); print("FIN: put there", put)
        _ = tap([board.buttons["Done"].firstMatch], 5); sleep(1); XCUIDevice.shared.press(.home); sleep(6); picture("7-home")
        XCTAssertTrue(there, "the app is not among the widgets")
    }
}
