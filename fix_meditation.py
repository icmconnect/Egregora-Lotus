import re

with open('src/pages/Meditation.tsx', 'r') as f:
    content = f.read()

# I will replace the messy end with a clean one
pattern = re.compile(r'<section className="mt-8 space-y-4">.*', re.DOTALL)
replacement = """<section className="mt-8 space-y-4">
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
    </div>
  );
}
"""
content = pattern.sub(replacement, content)

with open('src/pages/Meditation.tsx', 'w') as f:
    f.write(content)
