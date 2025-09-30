'use client'

import Link from 'next/link'
import { Button } from '@radix-ui/themes'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { useAppSelector } from '@/store/hooks'

 function Header() {
  return (
    <header className="fixed w-full z-50 bg-white/80 backdrop-blur-lg">
      <div className="max-w-7xl mx-auto flex justify-between items-center px-6 py-4">
        <div className="flex items-center space-x-2">
          <span className="material-icons-round text-[#00A875] text-3xl">language</span>
      <h1 className="text-2xl font-bold text-[#00A875]">MosAIQ LQA</h1>
        </div>
        <nav className="hidden md:flex items-center space-x-8">
          <Link href="#features" className="text-gray-600 hover:text-[#00A875] transition-colors">Features</Link>
          <Link href="#how-it-works" className="text-gray-600 hover:text-[#00A875] transition-colors">How It Works</Link>
          <Link href="#contact" className="text-gray-600 hover:text-[#00A875] transition-colors">Contact</Link>
          <Link href="/login" className="bg-[#00A875] hover:bg-[#008d62] text-white px-6 py-2 rounded-lg font-semibold transition-all duration-200 transform hover:scale-105">
            Login
          </Link>
      </nav>
        <button className="md:hidden text-gray-600">
          <span className="material-icons-round">menu</span>
        </button>
      </div>
    </header>
  )
}

function Hero() {
  return (
    <section className="pt-24 pb-16 px-6 bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-12">
          <div className="flex-1 text-center lg:text-left">
            <h2 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-6 leading-tight">
              Quality-Driven <span className="text-[#00A875]">Localization</span> Workflow
            </h2>
            <p className="text-gray-600 text-lg mb-8 max-w-xl">
              Streamline your translation, QA, and review process with MosAIQ LQA — built for teams that value precision and efficiency.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <Link href="/login" className="bg-[#00A875] hover:bg-[#008d62] text-white px-8 py-3 rounded-lg font-semibold transition-all duration-200 transform hover:scale-105 text-center">
                Get Started
              </Link>
              <Link href="#how-it-works" className="border-2 border-[#00A875] text-[#00A875] px-8 py-3 rounded-lg font-semibold hover:bg-[#00A875] hover:text-white transition-all duration-200 text-center">
                Learn More
              </Link>
            </div>
          </div>
          <div className="flex-1 relative">
            <div className="relative z-10 bg-white rounded-2xl shadow-xl p-4">
              <div className="aspect-[4/3] relative bg-gradient-to-br from-[#00A875]/10 to-[#00A875]/5 rounded-xl overflow-hidden">
                {/* Main Dashboard Preview */}
                <div className="absolute inset-4 bg-white rounded-lg shadow-lg p-4">
                  {/* Header */}
                  <div className="flex items-center gap-4 mb-4">
                    <div className="h-10 w-10 rounded-lg bg-[#00A875]/10 flex items-center justify-center">
                      <span className="material-icons-round text-[#00A875]">translate</span>
                    </div>
                    <div>
                      <div className="h-4 w-32 bg-gray-200 rounded"></div>
                      <div className="h-3 w-24 bg-gray-100 rounded mt-1"></div>
                    </div>
                  </div>
                  
                  {/* Content */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="h-24 bg-gray-50 rounded-lg p-3">
                      <div className="h-3 w-16 bg-gray-200 rounded mb-2"></div>
                      <div className="h-4 w-24 bg-gray-300 rounded"></div>
                      <div className="mt-2 space-y-1">
                        <div className="h-2 w-full bg-gray-200 rounded"></div>
                        <div className="h-2 w-3/4 bg-gray-200 rounded"></div>
                      </div>
                    </div>
                    <div className="h-24 bg-gray-50 rounded-lg p-3">
                      <div className="h-3 w-16 bg-gray-200 rounded mb-2"></div>
                      <div className="h-4 w-24 bg-gray-300 rounded"></div>
                      <div className="mt-2 space-y-1">
                        <div className="h-2 w-full bg-gray-200 rounded"></div>
                        <div className="h-2 w-2/3 bg-gray-200 rounded"></div>
                      </div>
                    </div>
                  </div>

                  {/* Progress Bars */}
                  <div className="mt-4 space-y-2">
                    <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full w-3/4 bg-[#00A875] rounded-full"></div>
                    </div>
                    <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full w-1/2 bg-[#00A875] rounded-full"></div>
                    </div>
                  </div>
                </div>

                {/* Floating Elements */}
                <div className="absolute top-8 right-8 h-16 w-16 bg-white rounded-lg shadow-lg flex items-center justify-center transform rotate-6">
                  <span className="material-icons-round text-[#00A875] text-2xl">auto_awesome</span>
                </div>
                <div className="absolute bottom-12 left-8 h-16 w-16 bg-white rounded-lg shadow-lg flex items-center justify-center transform -rotate-6">
                  <span className="material-icons-round text-[#00A875] text-2xl">psychology</span>
                </div>
              </div>
            </div>
            <div className="absolute inset-0 bg-[#00A875]/10 rounded-2xl transform translate-x-4 translate-y-4 -z-10"></div>
            {/* Decorative Blobs */}
            <div className="absolute -top-6 -right-6 h-24 w-24 bg-[#00A875]/20 rounded-full blur-2xl"></div>
            <div className="absolute -bottom-6 -left-6 h-24 w-24 bg-[#00A875]/20 rounded-full blur-2xl"></div>
          </div>
        </div>
      </div>
    </section>
  )
}

function Features() {
  const features = [
    {
      icon: 'translate',
      title: 'Smart Translation',
      description: 'AI-powered translation suggestions and quality checks for faster localization.'
    },
    {
      icon: 'auto_awesome',
      title: 'Quality Assurance',
      description: 'Automated QA tools to ensure consistency and accuracy across all translations.'
    },
    {
      icon: 'groups',
      title: 'Team Collaboration',
      description: 'Real-time collaboration tools for translators, reviewers, and project managers.'
    },
    {
      icon: 'insights',
      title: 'Analytics',
      description: 'Comprehensive analytics and reporting for tracking project progress and quality metrics.'
    },
    {
      icon: 'integration_instructions',
      title: 'Easy Integration',
      description: 'Seamless integration with your existing workflow and tools.'
    },
    {
      icon: 'schedule',
      title: 'Time Saving',
      description: 'Automated processes and efficient workflows to reduce project completion time.'
    }
  ]

  return (
    <section id="features" className="py-20 px-6 bg-gray-50">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Powerful Features for Your Localization Needs
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Everything you need to manage your localization projects efficiently and ensure the highest quality translations.
          </p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div key={index} className="bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-shadow duration-200">
              <span className="material-icons-round text-[#00A875] text-3xl mb-4">{feature.icon}</span>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">{feature.title}</h3>
              <p className="text-gray-600">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function HowItWorks() {
  const steps = [
    {
      number: '01',
      title: 'Upload Content',
      description: 'Upload your content in any format and let our system prepare it for translation.'
    },
    {
      number: '02',
      title: 'AI Processing',
      description: 'Our AI analyzes the content and provides smart translation suggestions.'
    },
    {
      number: '03',
      title: 'Human Review',
      description: 'Expert linguists review and refine the translations for perfect quality.'
    },
    {
      number: '04',
      title: 'Quality Check',
      description: 'Automated and manual QA processes ensure the highest standards.'
    }
  ]

  return (
    <section id="how-it-works" className="py-20 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            How MosAIQ LQA Works
      </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            A simple yet powerful process that combines AI efficiency with human expertise.
          </p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, index) => (
            <div key={index} className="relative">
              <div className="bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-shadow duration-200">
                <div className="text-4xl font-bold text-[#00A875]/20 mb-4">{step.number}</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">{step.title}</h3>
                <p className="text-gray-600">{step.description}</p>
              </div>
              {index < steps.length - 1 && (
                <div className="hidden lg:block absolute top-1/2 right-0 transform translate-x-1/2 -translate-y-1/2">
                  <span className="material-icons-round text-[#00A875] text-3xl">arrow_forward</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}



function Contact() {
  return (
    <section id="contact" className="py-20 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Get in Touch
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Have questions? We're here to help. Contact our team for more information.
          </p>
        </div>
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <form className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <input
                  type="text"
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00A875] focus:border-transparent"
                  placeholder="Your name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00A875] focus:border-transparent"
                  placeholder="you@example.com"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
                <textarea
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00A875] focus:border-transparent"
                  rows={4}
                  placeholder="Your message"
                ></textarea>
              </div>
              <button
                type="submit"
                className="w-full bg-[#00A875] text-white font-semibold py-3 rounded-lg hover:bg-[#008d62] transition-colors duration-200"
              >
                Send Message
              </button>
            </form>
          </div>
          <div className="space-y-8">
            <div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Visit Us</h3>
              <p className="text-gray-600">
                123 Translation Street<br />
                Language Valley, LG 12345<br />
                United States
              </p>
            </div>
            <div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Contact Info</h3>
              <div className="space-y-2">
                <p className="text-gray-600 flex items-center">
                  <span className="material-icons-round text-[#00A875] mr-2">email</span>
                  contact@mosaiq-lqa.com
                </p>
                <p className="text-gray-600 flex items-center">
                  <span className="material-icons-round text-[#00A875] mr-2">phone</span>
                  +1 (555) 123-4567
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="bg-gray-900 text-white py-12 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="grid md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center space-x-2 mb-6">
              <span className="material-icons-round text-[#00A875] text-3xl">language</span>
              <h3 className="text-xl font-bold text-[#00A875]">MosAIQ LQA</h3>
            </div>
            <p className="text-gray-400">
              Quality-driven localization workflow platform for modern teams.
            </p>
          </div>
          <div>
            <h4 className="text-lg font-semibold mb-4">Product</h4>
            <ul className="space-y-2">
              <li><Link href="#features" className="text-gray-400 hover:text-white transition-colors">Features</Link></li>
              <li><Link href="#" className="text-gray-400 hover:text-white transition-colors">Security</Link></li>
              <li><Link href="#" className="text-gray-400 hover:text-white transition-colors">Enterprise</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-lg font-semibold mb-4">Company</h4>
            <ul className="space-y-2">
              <li><Link href="#" className="text-gray-400 hover:text-white transition-colors">About</Link></li>
              <li><Link href="#" className="text-gray-400 hover:text-white transition-colors">Careers</Link></li>
              <li><Link href="#contact" className="text-gray-400 hover:text-white transition-colors">Contact</Link></li>
              <li><Link href="#" className="text-gray-400 hover:text-white transition-colors">Blog</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-lg font-semibold mb-4">Legal</h4>
            <ul className="space-y-2">
              <li><Link href="#" className="text-gray-400 hover:text-white transition-colors">Privacy</Link></li>
              <li><Link href="#" className="text-gray-400 hover:text-white transition-colors">Terms</Link></li>
              <li><Link href="#" className="text-gray-400 hover:text-white transition-colors">Cookie Policy</Link></li>
              <li><Link href="#" className="text-gray-400 hover:text-white transition-colors">Licenses</Link></li>
            </ul>
          </div>
        </div>
                <div className="border-t border-gray-800 mt-12 pt-8 text-center">
          <p className="text-gray-400">
            &copy; {new Date().getFullYear()} MosAIQ LQA. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  )
}

export default function Home() {
  const router = useRouter()
  const { user } = useAppSelector((state) => state.auth)

  useEffect(() => {
    if (user && user.role) {
      const role = String(user.role).toLowerCase()
      if (role === 'linguist') {
        router.replace('/dashboard')
      } else {
        router.replace('/projects')
      }
    }
  }, [user, router])

  return (
    <>
      <Header />
      <main>
      <Hero />
        <Features />
        <HowItWorks />
        <Contact />
      </main>
      <Footer />
    </>
  )
}
