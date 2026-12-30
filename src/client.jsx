import React from 'react'
import { hydrateRoot } from 'react-dom/client'
import App from './App.jsx'

const container = document.getElementById('site')
function mount(Project) {
  hydrateRoot(container, <App {...container.dataset} Project={Project} />)
}

if (container.dataset.page === 'project') {
  import('./Project.jsx').then(({ default: Project }) => mount(Project))
} else mount()
