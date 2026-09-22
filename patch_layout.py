import re

with open('src/components/Layout.tsx', 'r') as f:
    content = f.read()

replacement = """          </button>
          
          <button
            type="button"
            onClick={() => {
              setIsSidebarOpen(false);
              setShowResourcesModal(true);
            }}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-neon-cyan bg-neon-cyan/10 hover:bg-neon-cyan/20 border border-neon-cyan/30 group cursor-pointer text-left mb-4 shadow-sm"
          >
            <BookOpen className="w-4 h-4 shrink-0" />
            <span className="truncate">📖 Manual do Aluno</span>
          </button>
"""

content = content.replace('          </button>\n\n          {navItems.map((item) => {', replacement + '\n          {navItems.map((item) => {')

with open('src/components/Layout.tsx', 'w') as f:
    f.write(content)
