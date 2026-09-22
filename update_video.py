import re

with open('src/components/VideoModal.tsx', 'r') as f:
    content = f.read()

replacement = """
                  {/* Protective Shields to block YouTube external links and Share button */}
                  <div className="absolute inset-0 pointer-events-none z-10">
                    {/* Topo — título */}
                    <div className="absolute top-0 left-0 right-0 h-16 pointer-events-auto" onClick={(e) => e.preventDefault()} />
                    {/* Faixa inferior central — botões tipo "Ver mais tarde", "Compartilhar" */}
                    <div className="absolute bottom-0 left-1/4 right-1/4 h-20 pointer-events-auto" onClick={(e) => e.preventDefault()} />
                    {/* Cantos inferiores */}
                    <div className="absolute bottom-0 left-0 w-32 h-20 pointer-events-auto" onClick={(e) => e.preventDefault()} />
                    <div className="absolute bottom-0 right-0 w-32 h-20 pointer-events-auto" onClick={(e) => e.preventDefault()} />
                    {/* Canto superior direito — share */}
                    <div className="absolute top-0 right-0 w-24 h-14 pointer-events-auto" onClick={(e) => e.preventDefault()} />
                  </div>
"""

# Replace everything after </iframe> and before </>
pattern = re.compile(r'</iframe>.*?</>', re.DOTALL)
content = pattern.sub('</iframe>' + replacement + '                </>', content)

with open('src/components/VideoModal.tsx', 'w') as f:
    f.write(content)
