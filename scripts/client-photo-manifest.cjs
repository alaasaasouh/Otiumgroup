/* Project-relative paths to the selected photos and requested hero retouches.
 * The review folders preserve the client's original filenames and JPEG bytes.
 */
const original = (folder, file) => ['Client Photos - Review', folder, file];
module.exports = {
  hero: ['src', 'hero-images', 'london-microphone-horizontal.png'],
  production: original('02 - Productions', 'productions_hero.jpg'),
  events: original('06 - Event Locations', 'site_event_baalbek_concert.jpg'),
  'production-podcast': original('02 - Productions', 'productions_podcast_studio.jpg'),
  'production-documentary': original('02 - Productions', 'productions_documentary_doha.jpg'),
  'event-concert': original('03 - Events', 'events_hero_concert.jpg'),
  'event-corporate': original('03 - Events', 'events_corporate_launch.jpg'),
  'event-wedding': original('03 - Events', 'events_wedding.jpg'),
  'story-about': original('07 - About and Story', 'popup_about_us.jpg'),
  'story-mission': original('07 - About and Story', 'popup_our_mission.jpg'),
  'story-vision': original('07 - About and Story', 'popup_our_vision.jpg')
};
