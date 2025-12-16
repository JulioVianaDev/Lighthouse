const fs = require('fs')
const path = require('path')

const fruitsControllerPath = path.join(
  __dirname,
  '../docs/backend-api/fruits-controller-create.api.mdx'
)

const enhancedContent = `---
id: fruits-controller-create
title: "Create a new fruit"
description: "Create a new fruit"
sidebar_label: "Create a new fruit"
hide_title: true
hide_table_of_contents: true
api: eJzlVMFu2zAM/RWBZy1pBvTiW9qtQE8ruuwUBIMsM7FaWVIkum0Q+N8Hyk7qNkF22W0+2IlIvkc+ktqDDxgVGe/uKyjgLraG0q13FL21GH/riIoQJAQVVYOEMUGxXEmIuG0x0Y2vdlDs818TsYKCYosStHeEjtikQrBGZ47pU/KOz5KusVH8i3YBoQBfPqEm5omcERlMbHWqwZFXomjcBiTgm2qC5aN54K+ECpOOJjALFLCoUXCs8GtBNYo11wUd52V9vIz4iNVZvBx6Ahii0eMUXduUGMeAs8n1Obgc+AmukyMhl331h5wPVCsJZChnepubk3v2jTx0XQ+Qgnep1+/r1Yw/p+yZUNQqiRLRidRqjSmtW2t3ou95NYF/1kZTXVbonD6tM9sWhanQkVkbPJX+/x4Ow4n8bULuhtA8GaQ2vLyQ8RK7fSTux0ko4fB1IJXQINWer4bgU26sohoKmA4gEhLGl+OtwIPx+H4zfD+UedjkY0cGqQc9B51mk+tOgnFrnzUbarhR+hldJeYP92elL9/tYmyVwHn1frPJ1TDNSvM0sxxcUKPcKLmzAnwgPHaS8I2mwSrjuM9ttGzrtRkLXLNoxRL2+1Il/BVt1/HxtsW46xV7UdGokgtdrjoJNaoKIxTLPTzjjnPqN/DLgnnZ3bbMf7KNnTxEzLXGQBd9V6O+Pvz4uQAJ5XCRN77imKheQeZ3ASDB5/rzLuezPVjlNq3asG+Pyc8fQnQl+A==
sidebar_class_name: "post api-method"
info_path: docs/backend-api/backend-api
custom_edit_url: null
---

import MethodEndpoint from "@theme/ApiExplorer/MethodEndpoint";
import ParamsDetails from "@theme/ParamsDetails";
import RequestSchema from "@theme/RequestSchema";
import StatusCodes from "@theme/StatusCodes";
import OperationTabs from "@theme/OperationTabs";
import TabItem from "@theme/TabItem";
import Heading from "@theme/Heading";

<Heading
  as={"h1"}
  className={"openapi__heading"}
  children={"Create a new fruit"}
>
</Heading>

<MethodEndpoint
  method={"post"}
  path={"/fruits"}
  context={"endpoint"}
>
  
</MethodEndpoint>



Create a standard, premium, or organic fruit. The endpoint accepts different payload types based on fruit category. This endpoint supports three different schemas: **CreateFruitDto** (standard), **CreatePremiumFruitDto** (premium with quality grade and origin), and **CreateOrganicFruitDto** (organic with certification). Select a schema tab below to see its structure.

<Heading
  id={"request"}
  as={"h2"}
  className={"openapi-tabs__heading"}
  children={"Request"}
>
</Heading>

<ParamsDetails
  parameters={[]}
>
  
</ParamsDetails>

<Heading
  id={"body"}
  as={"h3"}
  children={"Request Body"}
>
</Heading>

<OperationTabs>

<TabItem value="standard" label="Standard Fruit" default>

<RequestSchema
  title={"Standard Fruit Schema (CreateFruitDto)"}
  body={{"required":true,"content":{"application/json":{"schema":{"type":"object","properties":{"name":{"type":"string","example":"Apple","description":"The name of the fruit"},"color":{"type":"string","example":"Red","description":"The color of the fruit"},"price":{"type":"number","example":1.5,"description":"The price of the fruit","minimum":0}},"required":["name","color","price"],"title":"CreateFruitDto"}}}}}
>
  
</RequestSchema>

### Example

\`\`\`json
{
  "name": "Apple",
  "color": "Red",
  "price": 1.5
}
\`\`\`

</TabItem>

<TabItem value="premium" label="Premium Fruit">

<RequestSchema
  title={"Premium Fruit Schema (CreatePremiumFruitDto)"}
  body={{"required":true,"content":{"application/json":{"schema":{"type":"object","properties":{"name":{"type":"string","example":"Dragon Fruit","description":"The name of the premium fruit"},"color":{"type":"string","example":"Pink","description":"The color of the fruit"},"price":{"type":"number","example":15.99,"description":"The price of the premium fruit"},"qualityGrade":{"type":"string","example":"Grade A","description":"The quality grade of the premium fruit"},"origin":{"type":"string","example":"Imported","description":"Origin of the premium fruit"},"nutritionalBenefits":{"type":"array","items":{"type":"string"},"example":["Vitamin C","Antioxidants"],"description":"Nutritional benefits"}},"required":["name","color","price","origin"],"title":"CreatePremiumFruitDto"}}}}}
>
  
</RequestSchema>

### Example

\`\`\`json
{
  "name": "Dragon Fruit",
  "color": "Pink",
  "price": 15.99,
  "qualityGrade": "Grade A",
  "origin": "Imported",
  "nutritionalBenefits": ["Vitamin C", "Antioxidants"]
}
\`\`\`

</TabItem>

<TabItem value="organic" label="Organic Fruit">

<RequestSchema
  title={"Organic Fruit Schema (CreateOrganicFruitDto)"}
  body={{"required":true,"content":{"application/json":{"schema":{"type":"object","properties":{"name":{"type":"string","example":"Organic Apple","description":"The name of the organic fruit"},"color":{"type":"string","example":"Green","description":"The color of the fruit"},"price":{"type":"number","example":3.5,"description":"The price of the organic fruit"},"certification":{"type":"string","example":"USDA Organic","description":"Organic certification label"},"harvestDate":{"type":"string","example":"2024-11-26","description":"Harvest date"},"locallySourced":{"type":"boolean","example":true,"description":"Whether the fruit is locally sourced","default":false}},"required":["name","color","price","certification","locallySourced"],"title":"CreateOrganicFruitDto"}}}}}
>
  
</RequestSchema>

### Example

\`\`\`json
{
  "name": "Organic Apple",
  "color": "Green",
  "price": 3.5,
  "certification": "USDA Organic",
  "harvestDate": "2024-11-26",
  "locallySourced": true
}
\`\`\`

</TabItem>

</OperationTabs>

<StatusCodes
  id={undefined}
  label={undefined}
  responses={{"201":{"description":"The fruit has been successfully created.","content":{"application/json":{"schema":{"type":"object","properties":{"id":{"type":"number","example":1,"description":"The unique identifier of the fruit"},"name":{"type":"string","example":"Apple","description":"The name of the fruit"},"color":{"type":"string","example":"Red","description":"The color of the fruit"},"price":{"type":"number","example":1.5,"description":"The price of the fruit"}},"required":["id","name","color","price"],"title":"Fruit"}}}}}}
>
  
</StatusCodes>
`

if (fs.existsSync(fruitsControllerPath)) {
  fs.writeFileSync(fruitsControllerPath, enhancedContent, 'utf8')
  console.log('✅ Enhanced fruits-controller-create.api.mdx with all three schemas')
} else {
  console.log('⚠️  File not found:', fruitsControllerPath)
}
