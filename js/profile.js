const profile = {
  name: 'Shikhar Yadav',
  email: 'shikharyadav704@gmail.com',
  github: 'https://github.com/Shikharyadav25',
  linkedin: 'https://www.linkedin.com/in/shikhar-yadav-16733330a/',
  resume: 'assets/Shikhar-Yadav-Resume.pdf',
  profiles: {
    LeetCode: 'https://leetcode.com/u/shikharyadav07/',
    Codeforces: 'https://codeforces.com/profile/shikharyadav595',
    CodeChef: 'https://www.codechef.com/users/shikhar_77',
  },
  skills: [
    ['Languages', 'Java, Python, C, C++, TypeScript, JavaScript, SQL'],
    ['Frontend', 'React, Next.js, Tailwind CSS'],
    ['Backend', 'Node.js, Express, Spring Boot, FastAPI'],
    ['Data', 'PostgreSQL, Firebase, MongoDB, Prisma'],
    ['Machine learning', 'PyTorch, scikit-learn, NumPy, Pandas, Streamlit'],
    ['Tools', 'Git, Docker, Postman, Vercel'],
  ],
};
const work = [
  {
    id: 'mirr',
    name: 'MIRR',
    title: 'Forecasting India’s weather',
    event: 'ISRO · Bharatiya Antariksh Hackathon',
    intro:
      'What changes if a region gets 50% more rain? I built a climate dashboard where you can change the inputs and watch the forecast respond.',
    detail:
      'I combined 23 million satellite and weather station records from INSAT and IMD, aligned them by time and location, then trained separate models for rainfall and temperature. FastAPI serves multi-day forecasts to an interactive map.',
    stack: 'Python · PyTorch · FastAPI · Streamlit · NetCDF4',
    repo: 'MIRR',
    demo: 'https://drive.google.com/file/d/1yHdSgdgNW5dvYL6ls5tCmkujt1F5GsA3/view?usp=drive_link',
    action: 'Video walkthrough',
    art: 'cloud',
  },
  {
    id: 'match',
    name: 'Match Studio',
    title: 'Live scores and commentary',
    intro:
      'A scoreboard that keeps fans on the same ball even when they’re following the match from different servers.',
    detail:
      'I wrote a WebSocket protocol so each fan can subscribe to the matches they care about. Redis distributes ball-by-ball updates across servers, and a heartbeat every 30 seconds clears abandoned connections.',
    stack: 'Node.js · WebSockets · Redis · PostgreSQL · Drizzle',
    repo: 'Match-Socket',
    art: 'field',
  },
  {
    id: 'beyondnet',
    name: 'BeyondNet',
    title: 'Offline payment relay',
    intro:
      'An Android prototype that carries a payment request from phone to phone until one of them reaches the internet.',
    detail:
      'Nearby devices pass an encrypted request over Bluetooth. The first online device can send it to a demo bank, which records the outcome and sends a signed receipt back through the network.',
    stack: 'Android · Bluetooth · Java · PostgreSQL',
    repo: 'BeyondNet',
    art: 'signal',
  },
  {
    id: 'acm',
    name: 'Agent Commerce Middleman',
    title: 'Checkout for AI agents',
    event: 'Razorpay AI Buildathon',
    intro:
      'I built a checkout that remembers what a buyer asked an AI agent to purchase, even as the conversation changes.',
    detail:
      'The gateway saves the cart between turns and checks each transaction against the buyer’s instructions. It catches changes to the cart, spending over the limit and attempts to split a purchase across payments.',
    stack: 'Fastify · Next.js · PostgreSQL · Razorpay APIs',
    repo: 'agent-commerce-middleman',
    art: 'card',
  },
  {
    id: 'civic',
    name: 'Civic Connect',
    title: 'Map a neighbourhood issue',
    intro: 'Residents can pin a problem to a street, submit a report and check back on its status.',
    detail:
      'I connected the map and real-time status feed to Firebase. Google sign-in keeps the reports attached to the same person when they return on another device.',
    stack: 'React · Firebase · Google Auth · Tailwind CSS',
    demo: 'https://civiccconnect.vercel.app/',
    art: 'pin',
  },
  {
    id: 'braille',
    name: 'BrailleBook',
    title: 'English and Hindi to Braille',
    intro: 'Turn typed text or an uploaded document into Braille, or listen to the text aloud.',
    detail:
      'The app converts English into Grade 1 Braille and Hindi into Bharati Braille. It also supports PDF and text files, a searchable reference chart and plain-text exports.',
    stack: 'Python · Flask · PyPDF2 · JavaScript',
    repo: '-BrailleBook',
    art: 'dots',
  },
  {
    id: 'stock',
    name: 'Stock Bull',
    title: 'Market data and news sentiment',
    intro: 'An experiment in combining historical NSE prices with the sentiment in financial headlines.',
    detail:
      'I used FinBERT to score news headlines and combined those scores with market data. The dashboard plots technical indicators and compares model predictions against historical outcomes.',
    stack: 'Python · XGBoost · LightGBM · FinBERT · PostgreSQL',
    repo: 'Stock-Bull',
    art: 'chart',
  },
  {
    id: 'shell',
    name: 'littleshell',
    title: 'A small Unix command shell',
    intro: 'I wanted to see what happens between pressing Enter and seeing the output of a command.',
    detail:
      'I built a shell in C that parses the command, launches a child process with fork and runs the program with exec. The parent returns to the prompt when the command finishes.',
    stack: 'C · Unix · Makefile',
    repo: 'shell',
    art: 'terminal',
  },
  {
    id: 'cureme',
    name: 'CureMe AI',
    title: 'A multilingual health assistant',
    event: 'IIT Delhi · Devcation Hack-n-Solve',
    intro:
      'A voice and image prototype for logging symptoms, checking meal ingredients and finding nearby clinics.',
    detail:
      'We designed the conversation to work in six regional languages. People can use a photo of a meal, speak a question or type into the same interface.',
    stack: 'React · Next.js · Voice and image input',
    demo: 'https://cureme-eight.vercel.app/',
    art: 'health',
  },
  {
    id: 'orion',
    name: 'Project Orion',
    title: 'Two ways to apply for a loan',
    event: 'EY Techathon 6.0',
    intro:
      'A loan application prototype with two paths through the same process. Users can chat with an assistant or fill out a step-by-step form.',
    detail:
      'The conversational flow hands the application between agents for sales, verification and underwriting. The form offers a way to compare the experience at each stage.',
    stack: 'React · Tailwind CSS · Agent workflows',
    demo: 'https://porion.netlify.app/',
    art: 'orbit',
  },
];
