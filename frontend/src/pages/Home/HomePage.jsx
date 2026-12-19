import { useEffect } from 'react'
import { searchBooks } from '@/services/openLibrary'
import { readParams, toSearchParams } from '@/pages/Discover/discoverOptions'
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
/** Fetches Discover's first page while the reader looks around, so it opens at once. */
function useWarmDiscover() {
  useEffect(() => {
    const idle = window.requestIdleCallback || ((cb) => setTimeout(cb, 2500))
    const cancel = window.cancelIdleCallback || clearTimeout
    const id = idle(() => searchBooks(toSearchParams(readParams(new URLSearchParams()))).catch(() => {}))
    return () => cancel(id)
  }, [])
}

export default function HomePage() {
  useWarmDiscover()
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
