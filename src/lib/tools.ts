interface ToolUse {
  tool: string
  projects: string[]
}

/** Cada herramienta con los proyectos donde se usó: más usadas primero, empates por nombre. */
export function toolIndex(projects: readonly { title: string; stack: readonly string[] }[]): ToolUse[] {
  const uses = new Map<string, string[]>()
  for (const { title, stack } of projects) {
    for (const tool of stack) uses.set(tool, [...(uses.get(tool) ?? []), title])
  }
  return [...uses]
    .map(([tool, used]) => ({ tool, projects: used }))
    .sort((a, b) => b.projects.length - a.projects.length || a.tool.localeCompare(b.tool, 'es'))
}
