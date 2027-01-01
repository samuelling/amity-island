// A second screen for a simulated iPhone, as if it stood before a television. Xcode 27 has no menu for that any more, so this asks CoreSimulator itself. For the simulator runs only.
// clang -fobjc-arc -framework Foundation -framework CoreGraphics ios/tools/second.m -o second && DEV="$(xcode-select -p)" ./second <udid> 1920 1080
#import <CoreGraphics/CoreGraphics.h>
#import <Foundation/Foundation.h>
#import <dlfcn.h>
#import <objc/message.h>
#import <objc/runtime.h>
#define ASK(type, o, name) ((type (*)(id, SEL))objc_msgSend)((o), sel_registerName(name))
static BOOL can(id o, const char *name) { @try { return [o respondsToSelector:sel_registerName(name)]; } @catch (NSException *x) { return NO; } }

static void names(void) {
    unsigned n = 0; Protocol *__unsafe_unretained *L = objc_copyProtocolList(&n);
    for (unsigned i = 0; i < n; i++) {
        NSString *p = @(protocol_getName(L[i])); if (![p hasPrefix:@"SimScreen"] && ![p hasPrefix:@"SimDeviceIOPort"]) continue;
        NSMutableArray *M = NSMutableArray.array; for (int r = 0; r < 2; r++) { unsigned k = 0; struct objc_method_description *D = protocol_copyMethodDescriptionList(L[i], r, YES, &k); for (unsigned j = 0; j < k; j++) [M addObject:@(sel_getName(D[j].name))]; free(D); }
        printf("  %s: %s\n", p.UTF8String, [M componentsJoinedByString:@" "].UTF8String);
    }
    free(L);
}

int main(int n, const char **a) {
    @autoreleasepool {
        setvbuf(stdout, NULL, _IONBF, 0); if (n < 4) return 2;
        if (!dlopen("/Library/Developer/PrivateFrameworks/CoreSimulator.framework/CoreSimulator", RTLD_NOW)) { printf("no CoreSimulator: %s\n", dlerror()); return 3; }
        NSError *e = nil; id C = NSClassFromString(@"SimServiceContext"), x = ((id (*)(id, SEL, id, NSError **))objc_msgSend)(C, sel_registerName("sharedServiceContextForDeveloperDir:error:"), @(getenv("DEV") ?: ""), &e);
        id s = x ? ((id (*)(id, SEL, NSError **))objc_msgSend)(x, sel_registerName("defaultDeviceSetWithError:"), &e) : nil, d = nil; for (id q in (s ? ASK(NSArray *, s, "devices") : @[])) if ([ASK(NSUUID *, q, "UDID").UUIDString isEqualToString:@(a[1])]) d = q;
        if (!d) { printf("no such simulator: %s\n", e.description.UTF8String ?: "?"); return 4; }
        id io = ASK(id, d, "io"); NSArray *P = io ? ASK(NSArray *, io, "ioPorts") : nil; printf("%lu ports\n", (unsigned long)P.count); id screen = nil; BOOL seen = NO;
        for (id p in P) {
            id q = can(p, "descriptor") ? ASK(id, p, "descriptor") : nil; BOOL is = q && can(q, "screenProperties"); printf("  %s / %s%s\n", object_getClassName(p), q ? object_getClassName(q) : "-", is ? "  a screen" : ""); if (!is) continue; seen = YES;
            id r = ASK(id, q, "screenProperties"); if (!r) continue; unsigned long long kind = can(r, "screenType") ? ASK(unsigned long long, r, "screenType") : 99; CGSize z = can(r, "pixelSize") ? ASK(CGSize, r, "pixelSize") : CGSizeZero; int on = can(r, "powerState") ? ASK(int, r, "powerState") : -1; printf("    kind %llu, %g by %g, power %d, modes %lu\n", kind, z.width, z.height, on, can(r, "supportedScreenModes") ? (unsigned long)[ASK(NSArray *, r, "supportedScreenModes") count] : 0); if (kind == 1 && !screen) screen = q;
        }
        if (!screen) { printf("none of them is a second screen\n"); if (!seen || getenv("NAMES")) names(); return 5; }
        CGSize z = CGSizeMake(atof(a[2]), atof(a[3])); id r = ASK(id, screen, "screenProperties"), mode = nil, any = nil;
        // 0 by 0: the television goes away again
        if (z.width < 1) {
            if (getenv("NAMES")) names(); __block BOOL ok = NO; __block NSError *no = nil;
            @try { ((void (*)(id, SEL, id, CGSize, id, dispatch_queue_t, void (^)(NSError *)))objc_msgSend)(screen, sel_registerName("setCurrentMode:pixelSize:carPlayProperties:completionQueue:completionHandler:"), nil, CGSizeZero, nil, dispatch_get_main_queue(), ^(NSError *q) { no = q; ok = YES; }); } @catch (NSException *x) { printf("not that way: %s\n", x.reason.UTF8String ?: "?"); }
            for (int i = 0; i < 80 && !ok; i++) [NSRunLoop.mainRunLoop runUntilDate:[NSDate dateWithTimeIntervalSinceNow:0.1]];
            [NSRunLoop.mainRunLoop runUntilDate:[NSDate dateWithTimeIntervalSinceNow:1]]; r = ASK(id, screen, "screenProperties"); CGSize now = ASK(CGSize, r, "pixelSize"); printf("%s, now %g by %g, power %d\n", !ok ? "no answer" : no ? no.description.UTF8String : "gone", now.width, now.height, can(r, "powerState") ? ASK(int, r, "powerState") : -1); return ok && !no ? 0 : 8;
        }
        for (id m in ASK(NSArray *, r, "supportedScreenModes")) { unsigned long long rule = ASK(unsigned long long, m, "sizeRule"); CGSize w = rule == 0 ? ASK(CGSize, m, "exactSize") : CGSizeZero; double hz = ASK(double, m, "refreshRate"), k = ASK(double, m, "preferredUIScale"); printf("    mode: rule %llu, %g by %g, %g, scale %g\n", rule, w.width, w.height, hz, k); if (k != 1) continue; if (hz >= 1000) hz /= 100; BOOL calm = hz > 48 && hz < 61; if (calm && !any) any = m; if (calm && rule == 0 && CGSizeEqualToSize(w, z)) mode = m; }
        if (!mode) mode = any ?: ASK(id, r, "currentMode"); if (!mode) { printf("no mode for it\n"); return 6; }
        __block BOOL done = NO; __block NSError *bad = nil; ((void (*)(id, SEL, id, CGSize, id, dispatch_queue_t, void (^)(NSError *)))objc_msgSend)(screen, sel_registerName("setCurrentMode:pixelSize:carPlayProperties:completionQueue:completionHandler:"), mode, z, nil, dispatch_get_main_queue(), ^(NSError *q) { bad = q; done = YES; });
        NSDate *end = [NSDate dateWithTimeIntervalSinceNow:20]; while (!done && end.timeIntervalSinceNow > 0) [NSRunLoop.mainRunLoop runUntilDate:[NSDate dateWithTimeIntervalSinceNow:0.1]];
        [NSRunLoop.mainRunLoop runUntilDate:[NSDate dateWithTimeIntervalSinceNow:1]]; r = ASK(id, screen, "screenProperties"); CGSize now = ASK(CGSize, r, "pixelSize"); printf("%s, now %g by %g, power %d\n", !done ? "no answer" : bad ? bad.description.UTF8String : "set", now.width, now.height, can(r, "powerState") ? ASK(int, r, "powerState") : -1); return done && !bad ? 0 : 7;
    }
}
