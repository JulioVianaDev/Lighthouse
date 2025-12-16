import React from 'react'
import Link from '@docusaurus/Link'
import Image from '@theme/IdealImage'
import useBaseUrl from '@docusaurus/useBaseUrl'
import { cn } from '@/lib/utils'
import { AnimatedGradientText } from '@/components/ui/animated-gradient-text'

const FrameworkPill = ({ framework }) => {
  return (
    <div className='inline-flex items-center rounded-full border border-gray-300 bg-white px-4 py-2 transition-all duration-200 hover:scale-105 hover:border-gray-300 hover:bg-white hover:shadow-md dark:border-gray-700 dark:bg-gray-800 dark:hover:border-gray-600 dark:hover:bg-gray-900'>
      <Image
        img={useBaseUrl(framework.icon)}
        alt={framework.name}
        className='mr-1.5 h-4 w-4 sm:mr-2'
      />
      <span className='text-sm font-semibold text-gray-700 sm:text-sm dark:text-gray-300'>
        {framework.name}
      </span>
    </div>
  )
}

export default function HeroBanner() {
  const technologies = [
    {
      id: 'nodejs',
      icon: '/img/react.svg',
      name: 'Node.js'
    },
    {
      id: 'typescript',
      icon: '/img/react.svg',
      name: 'TypeScript'
    },
    {
      id: 'nestjs',
      icon: '/img/react.svg',
      name: 'NestJS'
    }
  ]

  return (
    <div>
      <div className='px-4 py-8 sm:py-12'>
        <div className='mx-auto max-w-7xl'>
          <div className='text-center'>
            <div className='group relative mx-auto flex w-max items-center justify-center rounded-full bg-white px-4 py-1.5 shadow-[inset_0_-8px_10px_#8fdfff1f] transition-shadow duration-500 ease-out hover:shadow-[inset_0_-5px_10px_#8fdfff3f] dark:bg-transparent'>
              <span
                className={cn(
                  'animate-gradient absolute inset-0 block h-full w-full rounded-[inherit] bg-linear-to-r from-[#ffaa40]/50 via-[#9c40ff]/50 to-[#ffaa40]/50 bg-size-[300%_100%] p-px'
                )}
                style={{
                  WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                  WebkitMaskComposite: 'destination-out',
                  mask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                  maskComposite: 'subtract',
                  WebkitClipPath: 'padding-box'
                }}
              />
              <AnimatedGradientText className='text-sm font-medium'>
                🛒 Shopping Cart Checkout System
              </AnimatedGradientText>
            </div>

            <h1 className='mt-4 mb-4 text-[28px] leading-tight font-bold text-gray-900 sm:mt-6 sm:mb-6 sm:text-4xl md:text-5xl lg:text-6xl dark:text-white'>
              Lighthouse Backend Challenge
            </h1>

            <p className='mx-auto mb-6 max-w-2xl text-base leading-relaxed text-gray-600 sm:mb-8 sm:text-lg dark:text-gray-300'>
              A complete checkout system built with Node.js and TypeScript that supports product
              management, shopping carts, and advanced promotion rules. Automatically applies
              discounts and free items during checkout processing.
            </p>

            <div className='flex flex-wrap justify-center gap-4'>
              {technologies.map((tech) => (
                <FrameworkPill key={tech.id} framework={tech} />
              ))}
            </div>

            <div className='mt-6'>
              <Link
                to='/docs/backend-api/lighthouse-backend-challenge-api-documentation.info'
                className='inline-flex items-center rounded-lg bg-blue-600 px-6 py-3 text-base font-medium text-white transition-colors hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600'
              >
                📚 View API Documentation
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
