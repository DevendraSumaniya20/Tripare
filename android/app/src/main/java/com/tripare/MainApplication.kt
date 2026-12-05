package com.tripare

import android.app.Application
import com.facebook.cache.disk.DiskCacheConfig
import com.facebook.imagepipeline.backends.okhttp3.OkHttpImagePipelineConfigFactory
import com.facebook.imagepipeline.core.DownsampleMode
import com.facebook.react.PackageList
import com.facebook.react.ReactApplication
import com.facebook.react.ReactHost
import com.facebook.react.ReactNativeApplicationEntryPoint.loadReactNative
import com.facebook.react.defaults.DefaultReactHost.getDefaultReactHost
import com.facebook.react.modules.network.OkHttpClientProvider
import com.facebook.react.shell.MainPackageConfig

// Disk budget for downloaded breed photos; Fresco evicts least-recently-used past this.
private const val IMAGE_DISK_CACHE_BYTES = 150L * 1024 * 1024

class MainApplication : Application(), ReactApplication {

  override val reactHost: ReactHost by lazy {
    getDefaultReactHost(
      context = applicationContext,
      packageList =
        PackageList(this, MainPackageConfig(imagePipelineConfig()))
          .packages.apply {
          // Packages that cannot be autolinked yet can be added manually here, for example:
          // add(MyReactNativePackage())
        },
    )
  }

  private fun imagePipelineConfig() =
    OkHttpImagePipelineConfigFactory.newBuilder(this, OkHttpClientProvider.createClient(this))
      .setMainDiskCacheConfig(
        DiskCacheConfig.newBuilder(this).setMaxCacheSize(IMAGE_DISK_CACHE_BYTES).build(),
      )
      .setDownsampleMode(DownsampleMode.AUTO)
      .build()

  override fun onCreate() {
    super.onCreate()
    loadReactNative(this)
  }
}
