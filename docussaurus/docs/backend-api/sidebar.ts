import type { SidebarsConfig } from "@docusaurus/plugin-content-docs";

const sidebar: SidebarsConfig = {
  apisidebar: [
    {
      type: "doc",
      id: "backend-api/lighthouse-backend-challenge-api-documentation",
    },
    {
      type: "category",
      label: "app",
      items: [
        {
          type: "doc",
          id: "backend-api/app-controller-get-hello",
          label: "Get hello message",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "backend-api/app-controller-ping",
          label: "Health check",
          className: "api-method get",
        },
      ],
    },
    {
      type: "category",
      label: "products",
      items: [
        {
          type: "doc",
          id: "backend-api/products-controller-get-products",
          label: "Search and list products",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "backend-api/products-controller-create-product",
          label: "Create a new product",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "backend-api/products-controller-get-product-by-sku",
          label: "Get product by SKU",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "backend-api/products-controller-update-product",
          label: "Update a product",
          className: "api-method put",
        },
        {
          type: "doc",
          id: "backend-api/products-controller-delete-product",
          label: "Delete a product",
          className: "api-method delete",
        },
      ],
    },
    {
      type: "category",
      label: "promotions",
      items: [
        {
          type: "doc",
          id: "backend-api/promotions-controller-create-promotion",
          label: "Create a new promotion",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "backend-api/promotions-controller-get-promotions",
          label: "Get all promotions",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "backend-api/promotions-controller-get-promotion-by-id",
          label: "Get promotion by ID",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "backend-api/promotions-controller-update-promotion",
          label: "Update a promotion",
          className: "api-method put",
        },
        {
          type: "doc",
          id: "backend-api/promotions-controller-delete-promotion",
          label: "Delete a promotion",
          className: "api-method delete",
        },
      ],
    },
    {
      type: "category",
      label: "cart",
      items: [
        {
          type: "doc",
          id: "backend-api/cart-controller-create-cart",
          label: "Create a new cart",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "backend-api/cart-controller-get-cart",
          label: "Get cart by ID",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "backend-api/cart-controller-delete-cart",
          label: "Delete cart",
          className: "api-method delete",
        },
        {
          type: "doc",
          id: "backend-api/cart-controller-add-item-to-cart",
          label: "Add item to cart",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "backend-api/cart-controller-update-cart-item",
          label: "Update cart item quantity",
          className: "api-method put",
        },
        {
          type: "doc",
          id: "backend-api/cart-controller-remove-item-from-cart",
          label: "Remove item from cart",
          className: "api-method delete",
        },
      ],
    },
    {
      type: "category",
      label: "checkout",
      items: [
        {
          type: "doc",
          id: "backend-api/checkout-controller-create-checkout",
          label: "Create checkout from cart",
          className: "api-method post",
        },
      ],
    },
    {
      type: "category",
      label: "Schemas",
      items: [
        {
          type: "doc",
          id: "backend-api/schemas/createproductdto",
          label: "CreateProductDto",
          className: "schema",
        },
        {
          type: "doc",
          id: "backend-api/schemas/updateproductdto",
          label: "UpdateProductDto",
          className: "schema",
        },
        {
          type: "doc",
          id: "backend-api/schemas/createpromotiondto",
          label: "CreatePromotionDto",
          className: "schema",
        },
        {
          type: "doc",
          id: "backend-api/schemas/updatepromotiondto",
          label: "UpdatePromotionDto",
          className: "schema",
        },
        {
          type: "doc",
          id: "backend-api/schemas/additemtocartdto",
          label: "AddItemToCartDto",
          className: "schema",
        },
        {
          type: "doc",
          id: "backend-api/schemas/updatecartitemdto",
          label: "UpdateCartItemDto",
          className: "schema",
        },
        {
          type: "doc",
          id: "backend-api/schemas/createcheckoutdto",
          label: "CreateCheckoutDto",
          className: "schema",
        },
      ],
    },
  ],
};

export default sidebar.apisidebar;
