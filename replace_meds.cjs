const fs = require('fs');

let content = fs.readFileSync('src/pages/Meditation.tsx', 'utf8');

const newMeds = `const MEDITATIONS = [
  {
    id: 'parte1',
    title: 'Parte 1: Organização dos Chakras',
    durationMinutes: 15,
    impact: 5,
    inspiration: "Sustentação do campo vibracional e pontos de energia.",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
  },
  {
    id: 'parte2',
    title: 'Parte 2: Manifestação da Realidade Ideal',
    durationMinutes: 20,
    impact: 8,
    inspiration: "Alinhamento quântico para atração de objetivos.",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3"
  },
  {
    id: 'parte3',
    title: 'Parte 3: Colapso do Tempo (Criança Interior)',
    durationMinutes: 12,
    impact: 7,
    inspiration: "Cuidado e resgate das versões anteriores.",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3"
  }
];`;

content = content.replace(/const MEDITATIONS = \[[\s\S]*?\];/, newMeds);

fs.writeFileSync('src/pages/Meditation.tsx', content);
console.log('updated');
