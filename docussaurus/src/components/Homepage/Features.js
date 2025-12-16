const FeatureList = [
  {
    title: 'Product Management',
    Svg: require('@site/static/img/undraw_docusaurus_mountain.svg').default,
    description: (
      <>
        Create, update, and manage products with SKU, name, and price. The system supports 
        comprehensive product catalog management with full CRUD operations.
      </>
    )
  },
  {
    title: 'Shopping Cart',
    Svg: require('@site/static/img/undraw_docusaurus_tree.svg').default,
    description: (
      <>
        Create shopping carts and add items with quantities. Manage cart items by adding, 
        updating, or removing products. Each cart maintains its own state and can be retrieved 
        at any time.
      </>
    )
  },
  {
    title: 'Promotions & Discounts',
    Svg: require('@site/static/img/undraw_docusaurus_react.svg').default,
    description: (
      <>
        Define flexible promotion rules including Buy X Get Y deals, free items, and percentage 
        discounts. Promotions are automatically applied during checkout processing.
      </>
    )
  },
  {
    title: 'Smart Checkout',
    Svg: require('@site/static/img/undraw_docusaurus_react.svg').default,
    description: (
      <>
        Generate checkout from cart with automatic promotion application. The system calculates 
        subtotals, applies discounts, and provides detailed breakdowns including free items and 
        promotion details.
      </>
    )
  }
]

function Feature({ Svg, title, description }) {
  return (
    <div>
      <div className='text--center'>
        <Svg className='mx-auto h-52 w-52' role='img' />
      </div>
      <div className='text--center padding-horiz--md'>
        <p className='mb-2 text-xl font-bold'>{title}</p>
        <p className='mx-auto max-w-sm'>{description}</p>
      </div>
    </div>
  )
}

export default function HomepageFeatures() {
  return (
    <section className='py-10'>
      <div className='mx-auto max-w-7xl'>
        <div className='mb-8 text-center'>
          <h2 className='text-3xl font-bold text-gray-900 dark:text-white'>
            Main Features
          </h2>
          <p className='mt-2 text-lg text-gray-600 dark:text-gray-300'>
            Everything you need to build a complete e-commerce checkout system
          </p>
        </div>
        <div className='grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-2'>
          {FeatureList.map((props, idx) => (
            <Feature key={idx} {...props} />
          ))}
        </div>
      </div>
    </section>
  )
}
