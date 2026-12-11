# iOS projesine widget uzantısını ve uygulamaya özel Swift dosyalarını ekler.
# Codemagic'te (macOS) çalışır: ruby scripts/ios-add-widget.rb
# Tekrar çalıştırılırsa bir şey bozmaz; eksik olanları ekler.
require 'xcodeproj'

ROOT = File.expand_path('..', __dir__)
VERSION = ENV['MIHRA_VERSION'] || '1.0'
BUILD = ENV['MIHRA_BUILD'] || '1'
APP_ID = 'com.farukyalcin.mihra'
EXT_ID = "#{APP_ID}.widget"

project = Xcodeproj::Project.open(File.join(ROOT, 'ios/App/App.xcodeproj'))
app = project.targets.find { |t| t.name == 'App' } or abort('App hedefi yok')

# 1) Uygulama: widget köprüsü + kendi görünüm denetleyicisi + App Group yetkisi
app_group = project.main_group.find_subpath('App', false) or abort('App grubu yok')
%w[MihraWidgetPlugin.swift MainViewController.swift].each do |f|
  next if app_group.files.any? { |x| x.path == f }
  app.add_file_references([app_group.new_reference(f)])
end
app_group.new_reference('App.entitlements') unless app_group.files.any? { |x| x.path == 'App.entitlements' }
unless app_group.files.any? { |x| x.path == 'PrivacyInfo.xcprivacy' }
  app.add_resources([app_group.new_reference('PrivacyInfo.xcprivacy')])
end
# Bildirim sesleri (ezan 15 sn, diğerleri 12 sn; wav): iOS bildirim sesini uygulama paketinden çalar
%w[ezan_kisa.wav bildirim_melodi.wav bildirim_klasik.wav bildirim_sessiz.wav].each do |f|
  next if app_group.files.any? { |x| x.path == f }
  app.add_resources([app_group.new_reference(f)])
end
app.build_configurations.each do |c|
  c.build_settings['CODE_SIGN_ENTITLEMENTS'] = 'App/App.entitlements'
  c.build_settings['MARKETING_VERSION'] = VERSION
  c.build_settings['CURRENT_PROJECT_VERSION'] = BUILD
  c.build_settings['TARGETED_DEVICE_FAMILY'] = '1'
end

# 2) Widget uzantısı
ext = project.targets.find { |t| t.name == 'MihraWidget' }
unless ext
  ext = project.new_target(:app_extension, 'MihraWidget', :ios, '16.0', nil, :swift)
  group = project.main_group.new_group('MihraWidget', 'MihraWidget')
  sources = Dir.children(File.join(ROOT, 'ios/App/MihraWidget')).select { |f| f.end_with?('.swift') }.sort
  ext.add_file_references(sources.map { |f| group.new_reference(f) })
  group.new_reference('Info.plist')
  group.new_reference('MihraWidget.entitlements')
  ext.add_resources([group.new_reference('PrivacyInfo.xcprivacy')])
  ext.add_system_frameworks(%w[WidgetKit SwiftUI])

  app.add_dependency(ext)
  embed = app.new_copy_files_build_phase('Embed Foundation Extensions')
  embed.symbol_dst_subfolder_spec = :plug_ins
  file = embed.add_file_reference(ext.product_reference, true)
  file.settings = { 'ATTRIBUTES' => ['RemoveHeadersOnCopy'] }
end
ext.build_configurations.each do |c|
  s = c.build_settings
  s['PRODUCT_BUNDLE_IDENTIFIER'] = EXT_ID
  s['PRODUCT_NAME'] = '$(TARGET_NAME)'
  s['INFOPLIST_FILE'] = 'MihraWidget/Info.plist'
  s['GENERATE_INFOPLIST_FILE'] = 'NO'
  s['CODE_SIGN_ENTITLEMENTS'] = 'MihraWidget/MihraWidget.entitlements'
  s['IPHONEOS_DEPLOYMENT_TARGET'] = '16.0'
  s['SWIFT_VERSION'] = '5.0'
  s['TARGETED_DEVICE_FAMILY'] = '1'
  s['MARKETING_VERSION'] = VERSION
  s['CURRENT_PROJECT_VERSION'] = BUILD
  s['SKIP_INSTALL'] = 'YES'
  s['LD_RUNPATH_SEARCH_PATHS'] = ['$(inherited)', '@executable_path/Frameworks', '@executable_path/../../Frameworks']
  s['ASSETCATALOG_COMPILER_WIDGET_BACKGROUND_COLOR_NAME'] = ''
end

project.save
puts "Hazır: App + MihraWidget (#{EXT_ID}), sürüm #{VERSION} (#{BUILD})"
