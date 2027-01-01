export const genres = ['Romance','Mystery','Fantasy','Science fiction','Self-development','Classics','Non-fiction','Thriller'] as const;
export type Genre = typeof genres[number];
type Recommendation = {title:string; author:string; note:string};
export const recommendations: Record<Genre, Recommendation[]> = {
 Romance:[
  {title:'Pride and Prejudice',author:'Jane Austen',note:'Witty first impressions, slow-burn romance and second chances.'},
  {title:'The Flatshare',author:"Beth O’Leary",note:'An unconventional living arrangement turns into a warm romantic story.'},
  {title:'Book Lovers',author:'Emily Henry',note:'A charming small-town escape with sharp dialogue and big feelings.'}],
 Mystery:[
  {title:'The Thursday Murder Club',author:'Richard Osman',note:'Four unlikely friends investigate a murder in their retirement village.'},
  {title:'The Murder of Roger Ackroyd',author:'Agatha Christie',note:'A clever village mystery starring detective Hercule Poirot.'},
  {title:'The Hound of the Baskervilles',author:'Arthur Conan Doyle',note:'Sherlock Holmes investigates a haunting legend on the moors.'}],
 Fantasy:[
  {title:'The Hobbit',author:'J. R. R. Tolkien',note:'A reluctant adventurer discovers courage, friendship and a magical world.'},
  {title:'The Night Circus',author:'Erin Morgenstern',note:'A dreamlike circus hides a dangerous magical competition.'},
  {title:'Circe',author:'Madeline Miller',note:'Greek mythology retold through the journey of an extraordinary witch.'}],
 'Science fiction':[
  {title:'Project Hail Mary',author:'Andy Weir',note:'A lone astronaut must solve a mystery to save humanity.'},
  {title:'The Martian',author:'Andy Weir',note:'A resourceful astronaut uses science to survive on Mars.'},
  {title:'Dune',author:'Frank Herbert',note:'Adventure, politics and ecology on a vast desert planet.'}],
 'Self-development':[
  {title:'Atomic Habits',author:'James Clear',note:'Practical ideas for building small habits that compound over time.'},
  {title:'Deep Work',author:'Cal Newport',note:'Explore strategies for focused work in a distracted world.'},
  {title:'The Psychology of Money',author:'Morgan Housel',note:'Reflections on how human behavior shapes financial decisions.'}],
 Classics:[
  {title:'Little Women',author:'Louisa May Alcott',note:'Four sisters grow up, pursue dreams and find their own paths.'},
  {title:'Jane Eyre',author:'Charlotte Brontë',note:'A remarkable story of independence, love and moral courage.'},
  {title:'The Great Gatsby',author:'F. Scott Fitzgerald',note:'Ambition, longing and illusion in the Jazz Age.'}],
 'Non-fiction':[
  {title:'Educated',author:'Tara Westover',note:'A memoir about education, family and finding an independent voice.'},
  {title:'The Immortal Life of Henrietta Lacks',author:'Rebecca Skloot',note:'A compelling account of medicine, scientific discovery and ethics.'},
  {title:'The Diary of a Young Girl',author:'Anne Frank',note:'A moving first-person historical account of life in hiding.'}],
 Thriller:[
  {title:'The Silent Patient',author:'Alex Michaelides',note:'A psychotherapist investigates a mysterious silence after a crime.'},
  {title:'Gone Girl',author:'Gillian Flynn',note:'A disappearance exposes the unsettling secrets of a marriage.'},
  {title:'The Woman in the Window',author:'A. J. Finn',note:'A reclusive woman questions what she witnessed across the street.'}]
};
