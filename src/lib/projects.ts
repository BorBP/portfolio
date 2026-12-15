import { getCollection, type CollectionEntry } from 'astro:content'
import { toolIndex } from './tools'

export type Project = CollectionEntry<'projects'>

export async function getProjects(): Promise<Project[]> {
  return (await getCollection('projects')).sort((a, b) => a.data.order - b.data.order)
}

export async function getTools() {
  const projects = await getProjects()
  return toolIndex(projects.map(({ data }) => ({ title: data.title, stack: data.stack })))
}
