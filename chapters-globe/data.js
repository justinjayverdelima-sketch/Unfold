const chapters = [
 {id:'first-year',title:'1st Year',subtitle:'The beginning',icon:'sprout',description:'Add the story of your first year, early challenges, and first accomplishments.'},
 {id:'second-year',title:'2nd Year',subtitle:'Discovering my path',icon:'compass',description:'Add the subjects, skills, and experiences that helped you grow in your second year.'},
 {id:'third-year',title:'3rd Year',subtitle:'Putting ideas into practice',icon:'code',description:'Add your projects, collaborative work, and practical learning experiences.'},
 {id:'fourth-year',title:'4th Year',subtitle:'The final chapter',icon:'flag',description:'Add your final-year milestones, achievements, and preparations for the future.'},
 {id:'ojt',title:'OJT',subtitle:'Beyond the classroom',icon:'case',description:'Add your training organization, responsibilities, experiences, and lessons learned.'},
 {id:'memories',title:'Memories',subtitle:'Moments to keep',icon:'person',description:'A gallery for your college photos and reflections.'},
 {id:'contact',title:'Contact',subtitle:'Let’s stay connected',icon:'mail',description:'Add your preferred public contact details, professional email, and portfolio links.'},
 {id:'about-me',title:'About Me',subtitle:'Behind the Pages',description:'A space for the person behind this archive.'}
];

// Optional: add image or video paths to each chapter as media: "assets/your-file.mp4".

// Replace these clearly marked placeholders with your own photos and reflections.
// photo: gallery image; original: optional full-size image (falls back to photo).
// date: optional display label, e.g. an academic year; dateTime: optional ISO date.
// Keep alt descriptive of the actual image. Set placeholder to false for real photos.
const memories = [
  {id:'memory-01', photo:'assets/memories/placeholder-01.svg', title:'Memory 01', description:'Add a photo and a reflection from your college journey here.', date:'', alt:'Photo placeholder 01. No personal photo supplied.', placeholder:true},
  {id:'memory-02', photo:'assets/memories/placeholder-02.svg', title:'Memory 02', description:'Replace this placeholder with a moment you want to remember.', date:'', alt:'Photo placeholder 02. No personal photo supplied.', placeholder:true},
  {id:'memory-03', photo:'assets/memories/placeholder-03.svg', title:'Memory 03', description:'Add your own photo, then share what this memory means to you.', date:'', alt:'Photo placeholder 03. No personal photo supplied.', placeholder:true},
  {id:'memory-04', photo:'assets/memories/placeholder-04.svg', title:'Memory 04', description:'A space for a personal photo and the story behind it.', date:'', alt:'Photo placeholder 04. No personal photo supplied.', placeholder:true},
  {id:'memory-05', photo:'assets/memories/placeholder-05.svg', title:'Memory 05', description:'Replace this image and description with your own memory.', date:'', alt:'Photo placeholder 05. No personal photo supplied.', placeholder:true},
  {id:'memory-06', photo:'assets/memories/placeholder-06.svg', title:'Memory 06', description:'Add a photo, a reflection, and an optional date or academic year.', date:'', alt:'Photo placeholder 06. No personal photo supplied.', placeholder:true}
];

// Public fallback only: intentionally contains no invented personal information.
const aboutProfile = {
 display_name:'Your name',
 bio:'Your introduction belongs here. Share a little about the person behind these pages.',
 background:'Add your background, where you are in your journey, and what has shaped you.',
 interests:'Share the things that hold your curiosity.',
 skills:'Add the skills you are learning and developing.',
 ambitions:'Write about what you hope to explore, create, or become.',
 closing_message:'Leave a personal note for the people visiting your archive.'
};
