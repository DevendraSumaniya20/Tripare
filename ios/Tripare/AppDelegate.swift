import UIKit

@main
class AppDelegate: UIResponder, UIApplicationDelegate {
  func application(
    _ application: UIApplication,
    didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]? = nil
  ) -> Bool {
    // React Native's <Image> downloads go through NSURLSession's shared cache: cap it so
    // offline photos stay available without growing unbounded (LRU eviction past the limit).
    URLCache.shared = URLCache(
      memoryCapacity: 30 * 1024 * 1024,
      diskCapacity: 150 * 1024 * 1024
    )
    return true
  }
}
