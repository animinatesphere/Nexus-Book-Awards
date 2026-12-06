// Editorial photography from Unsplash (free to use under the Unsplash License).
// Swap any of these for your own photos: drop files in /public/images and use '/images/name.jpg'.
const u = (id, w = 1400) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=75`;

export const IMAGES = {
  libraryHall: u('1507842217343-583bb7270b66', 2000),
  libraryShelves: u('1481627834876-b7833e8f5570'),
  libraryAisle: u('1521587760476-6c12a4b040da'),
  wallOfBooks: u('1550399105-c4db5fb85c18'),
  bookStack: u('1512820790803-83ca734da794'),
  colourStack: u('1497633762265-9d179a990aa6'),
  bookstore: u('1495446815901-a7297e633e8d'),
  openBookLibrary: u('1524995997946-a1c2e315a42f'),
  bookGlasses: u('1519682337058-a94d519337bc'),
  booksPile: u('1532012197267-da84d127e765'),
  readingHands: u('1544716278-ca5e3f4abd8c'),
  openBook: u('1589998059171-988d887df646'),
  sunReading: u('1506880018603-83d5b814b5a6'),
  coffeeReading: u('1457369804613-52c61a468e7d'),
  childReading: u('1491841550275-ad7854e35ca6'),
  studyBooks: u('1456513080510-7bf3a84b82f8'),
  shelfHand: u('1513475382585-d06e58bcb0e0'),
  magazineBook: u('1543002588-bfa74002ed7e'),
  newspapers: u('1504711434969-e33886168f5c'),
  typewriter: u('1585829365295-ab7cd400c167'),
  writingDesk: u('1455390582262-044cdead277a'),
  writingHand: u('1471107340929-a87cd0f5b5f3'),
  podcastMic: u('1478737270239-2f02b77fc618'),
  studioMic: u('1590602847861-f357a9332bbc'),
};
