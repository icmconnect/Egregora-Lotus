import re

with open('src/components/Layout.tsx', 'r') as f:
    content = f.read()

content = re.sub(
    r'<button\s*onClick=\{\(\) => \{ setIsSidebarOpen\(false\); setShowResourcesModal\(true\); \}\}\s*className="[^"]*"\s*>\s*<Download className="w-3 h-3" \/>\s*Recursos\s*<\/button>',
    '',
    content,
    flags=re.MULTILINE
)

# make it a single col grid instead of grid-cols-2
content = content.replace('className="grid grid-cols-2 gap-2 pt-1"', 'className="grid grid-cols-1 gap-2 pt-1"')

with open('src/components/Layout.tsx', 'w') as f:
    f.write(content)
