declare module "virtual:catalogue/*" {
  const products: import("./productData").Product[];
  export default products;
}
