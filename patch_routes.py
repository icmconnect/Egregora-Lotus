import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

content = content.replace("import Dashboard from './pages/Dashboard';", "import Dashboard from './pages/Dashboard';\nimport ModulesHub from './pages/ModulesHub';")

route = """              <Route path="modulos" element={<ModulesHub />} />
              <Route path="modulo-1" element={"""

content = content.replace('              <Route path="modulo-1" element={', route)

with open('src/App.tsx', 'w') as f:
    f.write(content)
