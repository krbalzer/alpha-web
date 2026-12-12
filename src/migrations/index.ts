import * as migration_20261102_222550_initial from './20261102_222550_initial';
import * as migration_20261102_233535_blob_fields from './20261102_233535_blob_fields';
import * as migration_20261103_185429_location_copy from './20261103_185429_location_copy';
import * as migration_20261103_190052_location_leads from './20261103_190052_location_leads';
import * as migration_20261104_010546_portfolio_facts from './20261104_010546_portfolio_facts';
import * as migration_20261107_003536_location_hero_video from './20261107_003536_location_hero_video';
import * as migration_20261107_010725_video_renditions from './20261107_010725_video_renditions';
import * as migration_20261107_014948_pages_legal_leads from './20261107_014948_pages_legal_leads';
import * as migration_20261109_194524_episode_audience from './20261109_194524_episode_audience';
import * as migration_20261109_225411_location_google_place from './20261109_225411_location_google_place';
import * as migration_20261111_231533_inside_gallery from './20261111_231533_inside_gallery';
import * as migration_20261111_233205_inside_title from './20261111_233205_inside_title';
import * as migration_20261112_001903_location_name_chapter from './20261112_001903_location_name_chapter';
import * as migration_20261112_152919_location_order from './20261112_152919_location_order';
import * as migration_20261112_153419_treatments from './20261112_153419_treatments';
import * as migration_20261113_031223_location_google_snapshot from './20261113_031223_location_google_snapshot';
import * as migration_20261123_210306_roles_jobs_contributors from './20261123_210306_roles_jobs_contributors';
import * as migration_20261124_153330_training_university from './20261124_153330_training_university';
import * as migration_20261125_001721_partner_portal from './20261125_001721_partner_portal';
import * as migration_20261125_005459_portal_stages from './20261125_005459_portal_stages';
import * as migration_20261128_143138_episode_fill from './20261128_143138_episode_fill';
import * as migration_20261129_232002_phone_av1 from './20261129_232002_phone_av1';
import * as migration_20261130_042303_safari_hevc from './20261130_042303_safari_hevc';
import * as migration_20261130_180000_portal_profile from './20261130_180000_portal_profile';
import * as migration_20261201_180000_team_executive from './20261201_180000_team_executive';
import * as migration_20261202_180000_university_labs from './20261202_180000_university_labs';
import * as migration_20261202_190000_lead_screening from './20261202_190000_lead_screening';
import * as migration_20261202_200000_team_portrait from './20261202_200000_team_portrait';
import * as migration_20261202_210000_team_line from './20261202_210000_team_line';
import * as migration_20261202_220000_team_yearbook from './20261202_220000_team_yearbook';
import * as migration_20261202_230000_resources_port from './20261202_230000_resources_port';
import * as migration_20261203_000000_resources_access from './20261203_000000_resources_access';
import * as migration_20261203_010000_lead_dropbox from './20261203_010000_lead_dropbox';
import * as migration_20261205_120000_site_review from './20261205_120000_site_review';
import * as migration_20261205_130000_lead_outcome from './20261205_130000_lead_outcome';
import * as migration_20261206_120000_news from './20261206_120000_news';
import * as migration_20261206_130000_news_chapters from './20261206_130000_news_chapters';
import * as migration_20261207_120000_team_metric_counts from './20261207_120000_team_metric_counts';
import * as migration_20261207_130000_founder_record from './20261207_130000_founder_record';
import * as migration_20261208_120000_episode_paths from './20261208_120000_episode_paths';
import * as migration_20261208_130000_team_praise from './20261208_130000_team_praise';
import * as migration_20261208_140000_profile_invites from './20261208_140000_profile_invites';
import * as migration_20261208_150000_profile_invites_slack from './20261208_150000_profile_invites_slack';
import * as migration_20261208_160000_team_fit_line from './20261208_160000_team_fit_line';
import * as migration_20261212_120000_founder_record_url from './20261212_120000_founder_record_url';
import * as migration_20261212_130000_founder_action from './20261212_130000_founder_action';

export const migrations = [
  {
    up: migration_20261102_222550_initial.up,
    down: migration_20261102_222550_initial.down,
    name: '20261102_222550_initial',
  },
  {
    up: migration_20261102_233535_blob_fields.up,
    down: migration_20261102_233535_blob_fields.down,
    name: '20261102_233535_blob_fields',
  },
  {
    up: migration_20261103_185429_location_copy.up,
    down: migration_20261103_185429_location_copy.down,
    name: '20261103_185429_location_copy',
  },
  {
    up: migration_20261103_190052_location_leads.up,
    down: migration_20261103_190052_location_leads.down,
    name: '20261103_190052_location_leads',
  },
  {
    up: migration_20261104_010546_portfolio_facts.up,
    down: migration_20261104_010546_portfolio_facts.down,
    name: '20261104_010546_portfolio_facts',
  },
  {
    up: migration_20261107_003536_location_hero_video.up,
    down: migration_20261107_003536_location_hero_video.down,
    name: '20261107_003536_location_hero_video',
  },
  {
    up: migration_20261107_010725_video_renditions.up,
    down: migration_20261107_010725_video_renditions.down,
    name: '20261107_010725_video_renditions',
  },
  {
    up: migration_20261107_014948_pages_legal_leads.up,
    down: migration_20261107_014948_pages_legal_leads.down,
    name: '20261107_014948_pages_legal_leads',
  },
  {
    up: migration_20261109_194524_episode_audience.up,
    down: migration_20261109_194524_episode_audience.down,
    name: '20261109_194524_episode_audience',
  },
  {
    up: migration_20261109_225411_location_google_place.up,
    down: migration_20261109_225411_location_google_place.down,
    name: '20261109_225411_location_google_place',
  },
  {
    up: migration_20261111_231533_inside_gallery.up,
    down: migration_20261111_231533_inside_gallery.down,
    name: '20261111_231533_inside_gallery',
  },
  {
    up: migration_20261111_233205_inside_title.up,
    down: migration_20261111_233205_inside_title.down,
    name: '20261111_233205_inside_title',
  },
  {
    up: migration_20261112_001903_location_name_chapter.up,
    down: migration_20261112_001903_location_name_chapter.down,
    name: '20261112_001903_location_name_chapter',
  },
  {
    up: migration_20261112_152919_location_order.up,
    down: migration_20261112_152919_location_order.down,
    name: '20261112_152919_location_order',
  },
  {
    up: migration_20261112_153419_treatments.up,
    down: migration_20261112_153419_treatments.down,
    name: '20261112_153419_treatments',
  },
  {
    up: migration_20261113_031223_location_google_snapshot.up,
    down: migration_20261113_031223_location_google_snapshot.down,
    name: '20261113_031223_location_google_snapshot',
  },
  {
    up: migration_20261123_210306_roles_jobs_contributors.up,
    down: migration_20261123_210306_roles_jobs_contributors.down,
    name: '20261123_210306_roles_jobs_contributors',
  },
  {
    up: migration_20261124_153330_training_university.up,
    down: migration_20261124_153330_training_university.down,
    name: '20261124_153330_training_university',
  },
  {
    up: migration_20261125_001721_partner_portal.up,
    down: migration_20261125_001721_partner_portal.down,
    name: '20261125_001721_partner_portal',
  },
  {
    up: migration_20261125_005459_portal_stages.up,
    down: migration_20261125_005459_portal_stages.down,
    name: '20261125_005459_portal_stages',
  },
  {
    up: migration_20261128_143138_episode_fill.up,
    down: migration_20261128_143138_episode_fill.down,
    name: '20261128_143138_episode_fill',
  },
  {
    up: migration_20261129_232002_phone_av1.up,
    down: migration_20261129_232002_phone_av1.down,
    name: '20261129_232002_phone_av1',
  },
  {
    up: migration_20261130_042303_safari_hevc.up,
    down: migration_20261130_042303_safari_hevc.down,
    name: '20261130_042303_safari_hevc',
  },
  {
    up: migration_20261130_180000_portal_profile.up,
    down: migration_20261130_180000_portal_profile.down,
    name: '20261130_180000_portal_profile',
  },
  {
    up: migration_20261201_180000_team_executive.up,
    down: migration_20261201_180000_team_executive.down,
    name: '20261201_180000_team_executive'
  },
  {
    up: migration_20261202_180000_university_labs.up,
    down: migration_20261202_180000_university_labs.down,
    name: '20261202_180000_university_labs'
  },
  {
    up: migration_20261202_190000_lead_screening.up,
    down: migration_20261202_190000_lead_screening.down,
    name: '20261202_190000_lead_screening'
  },
  {
    up: migration_20261202_200000_team_portrait.up,
    down: migration_20261202_200000_team_portrait.down,
    name: '20261202_200000_team_portrait'
  },
  {
    up: migration_20261202_210000_team_line.up,
    down: migration_20261202_210000_team_line.down,
    name: '20261202_210000_team_line'
  },
  {
    up: migration_20261202_220000_team_yearbook.up,
    down: migration_20261202_220000_team_yearbook.down,
    name: '20261202_220000_team_yearbook'
  },
  {
    up: migration_20261202_230000_resources_port.up,
    down: migration_20261202_230000_resources_port.down,
    name: '20261202_230000_resources_port'
  },
  {
    up: migration_20261203_000000_resources_access.up,
    down: migration_20261203_000000_resources_access.down,
    name: '20261203_000000_resources_access'
  },
  {
    up: migration_20261203_010000_lead_dropbox.up,
    down: migration_20261203_010000_lead_dropbox.down,
    name: '20261203_010000_lead_dropbox'
  },
  {
    up: migration_20261205_120000_site_review.up,
    down: migration_20261205_120000_site_review.down,
    name: '20261205_120000_site_review'
  },
  {
    up: migration_20261205_130000_lead_outcome.up,
    down: migration_20261205_130000_lead_outcome.down,
    name: '20261205_130000_lead_outcome'
  },
  {
    up: migration_20261206_120000_news.up,
    down: migration_20261206_120000_news.down,
    name: '20261206_120000_news'
  },
  {
    up: migration_20261206_130000_news_chapters.up,
    down: migration_20261206_130000_news_chapters.down,
    name: '20261206_130000_news_chapters'
  },
  {
    up: migration_20261207_120000_team_metric_counts.up,
    down: migration_20261207_120000_team_metric_counts.down,
    name: '20261207_120000_team_metric_counts'
  },
  {
    up: migration_20261207_130000_founder_record.up,
    down: migration_20261207_130000_founder_record.down,
    name: '20261207_130000_founder_record'
  },
  {
    up: migration_20261208_120000_episode_paths.up,
    down: migration_20261208_120000_episode_paths.down,
    name: '20261208_120000_episode_paths'
  },
  {
    up: migration_20261208_130000_team_praise.up,
    down: migration_20261208_130000_team_praise.down,
    name: '20261208_130000_team_praise'
  },
  {
    up: migration_20261208_140000_profile_invites.up,
    down: migration_20261208_140000_profile_invites.down,
    name: '20261208_140000_profile_invites'
  },
  {
    up: migration_20261208_150000_profile_invites_slack.up,
    down: migration_20261208_150000_profile_invites_slack.down,
    name: '20261208_150000_profile_invites_slack'
  },
  {
    up: migration_20261208_160000_team_fit_line.up,
    down: migration_20261208_160000_team_fit_line.down,
    name: '20261208_160000_team_fit_line'
  },
  {
    up: migration_20261212_120000_founder_record_url.up,
    down: migration_20261212_120000_founder_record_url.down,
    name: '20261212_120000_founder_record_url'
  },
  {
    up: migration_20261212_130000_founder_action.up,
    down: migration_20261212_130000_founder_action.down,
    name: '20261212_130000_founder_action'
  },
];
