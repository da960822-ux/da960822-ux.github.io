import React from 'react'
import { hydrateRoot } from 'react-dom/client'
import App from './App.jsx'
import Project from './Project.jsx'

const container = document.getElementById('site')
hydrateRoot(container, <App {...container.dataset} Project={Project} />)
