let phase = 'Inspirar';
const setPhase = (fn) => { phase = fn(phase); }
for(let i=0; i<8; i++) {
  setPhase((currPhase) => {
    switch (currPhase) {
      case 'Inspirar': return 'Segurar';
      case 'Segurar': return 'Expirar';
      case 'Expirar': return 'Vazio';
      case 'Vazio': return 'Inspirar';
    }
  });
  console.log(phase);
}
