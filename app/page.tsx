'use client'


import Link from 'next/link'
import { Button } from '@radix-ui/themes'

 function Header() {
  return (
    <header className="flex justify-between items-center px-6 py-4 border-b border-gray-200 shadow-sm bg-white">
      <h1 className="text-2xl font-bold text-[#00A875]">MosAIQ LQA</h1>
      <nav className="space-x-6 text-sm text-gray-600">
        <Link href="#features">Features</Link>
        <Link href="#about">About</Link>
        <Link href="#contact">Contact</Link>
        <Button className="bg-[#00A875] hover:bg-[#008d62] text-white px-4 py-2 rounded-md text-sm">Get Started</Button>
      </nav>
    </header>
  )
}


function Hero() {
  return (
    <section className="flex flex-col justify-center items-center text-center py-24 px-6 bg-gray-50">
      <h2 className="text-4xl font-extrabold text-gray-900 mb-4 leading-tight">
        Quality-Driven Localization Workflow
      </h2>
      <p className="text-gray-600 max-w-xl text-lg mb-8">
        Streamline your translation, QA, and review process with MosAIQ LQA — built for teams that value precision.
      </p>
      <a
        href="#"
        className="inline-block bg-[#00A875] hover:bg-[#008d62] text-white px-6 py-3 rounded-lg font-semibold transition duration-200"
      >
        Explore Projects
      </a>
    </section>
  )
}


function Footer() {
  return (
    <footer className="text-center text-sm text-gray-500 py-6 border-t border-gray-200">
      &copy; {new Date().getFullYear()} MosAIQ LQA. All rights reserved.
    </footer>
  )
}



export default function Home() {
  return (
    <>
      <Header />
      <Hero />
      <Footer />
    </>
  )
}
