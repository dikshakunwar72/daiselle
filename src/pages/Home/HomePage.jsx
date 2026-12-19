import Hero from './sections/Hero'
import {
  TrendingSection,
  NewReleasesSection,
  MotivationSection,
  BiographySection,
  HiddenGemsSection,
  ReaderFavoritesSection,
} from './sections/BookFeeds'
import WorldSection from './sections/WorldSection'
import { GenreSection, LanguageSection } from './sections/BrowseSections'
import { AuthorSpotlightSection, CharacterSpotlightSection } from './sections/SpotlightSections'
import { BooksToFilmsSection, UpcomingAdaptationsSection } from './sections/AdaptationSections'
import CollectionsSection from './sections/CollectionsSection'
import ReviewsSection from './sections/ReviewsSection'

/**
 * The DAISELLE homepage. Each section below the hero loads its data only
 * as the reader scrolls toward it.
 */
export default function HomePage() {
  return (
    <>
      <Hero />
      <TrendingSection />
      <NewReleasesSection />
      <WorldSection />
      <GenreSection />
      <LanguageSection />
      <AuthorSpotlightSection />
      <CharacterSpotlightSection />
      <BooksToFilmsSection />
      <UpcomingAdaptationsSection />
      <MotivationSection />
      <BiographySection />
      <HiddenGemsSection />
      <ReaderFavoritesSection />
      <CollectionsSection />
      <ReviewsSection />
    </>
  )
}
