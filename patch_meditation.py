import re

with open('src/pages/Meditation.tsx', 'r') as f:
    content = f.read()

# Add import
if "SpotifyMeditationsSection" not in content:
    content = content.replace("import { useAppContext } from '../context/AppContext';", 
                              "import { useAppContext } from '../context/AppContext';\nimport SpotifyMeditationsSection from '../components/SpotifyMeditationsSection';")

replacement = """
      <section className="mt-8 space-y-4">
        <div>
          <h2 className="text-lg font-bold text-text-main flex items-center gap-2">
            <Music2 className="w-4 h-4 text-neon-cyan" />
            Meditações Guiadas — Dr. Joe Dispenza
          </h2>
          <p className="text-sm text-text-muted mt-1">
            Player oficial do Spotify integrado. Fones de ouvido recomendados.
          </p>
        </div>
        <SpotifyMeditationsSection />
      </section>
"""

# Replace the specific section
content = re.sub(
    r'<div className="pt-4">\s*<h2 className="text-xl font-bold text-text-main mb-4">Trilhas de Meditação Guiada</h2>\s*<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">.*?</div>\s*</div>',
    replacement,
    content,
    flags=re.DOTALL
)

with open('src/pages/Meditation.tsx', 'w') as f:
    f.write(content)
