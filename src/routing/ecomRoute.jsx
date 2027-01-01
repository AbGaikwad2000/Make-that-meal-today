// import { BrowserRouter, Routes, Route } from "react-router";
// import App from "../components/App";
// import Home from "../components/Home";
// import Addcategory from "../components/Addcategory";
// import Addbrand from "../components/Addbrand";
// import Addproduct from "../components/Addproduct";
// import Cart from "../components/Cart";
// import Pagenotfound from "../components/Pagenotfound";
// import Singleproduct from "../components/Singleproduct";

// const ecomRoute = (
//     <BrowserRouter>
//     <Routes>
//         <Route path="/" element={<App />}>
            
//             <Route path="" element={<Home />} />
//             <Route path="add-category" element={<Addcategory />} />
//             <Route path="add-brand" element={<Addbrand />} />
//             <Route path="add-product" element={<Addproduct />} />
//             <Route path="cart" element={<Cart />} />
//             <Route path="single-product" element={<Singleproduct />} />
//             <Route path="*" element={<Pagenotfound />} />
//         </Route>
//     </Routes>
// </BrowserRouter>
// );

// export default ecomRoute;
import { BrowserRouter, Routes, Route } from "react-router";
import App from "../components/App";
import Home from "../components/Home";
import Addproduct from "../components/Addproduct";
import Addcategory from "../components/Addcategory";
import Cart from "../components/Cart";
import Pagenotfound from "../components/Pagenotfound";
import ProductDetail from "../components/ProductDetail";
import Login from "../components/Login";
import Profile from "../components/Profile";
import About from "../components/About";
import Contact from "../components/Contact";
import Privacy from "../components/Privacy";

const ecomRoute = (
    <BrowserRouter>
    <Routes>
        <Route path="/" element={<App />}>
            
            <Route path="" element={<Home />} />
            {/* Categories can also be created from the product form. */}
            <Route path="add-category" element={<Addcategory />} />
            <Route path="add-product" element={<Addproduct />} />
            <Route path="cart" element={<Cart />} />
            <Route path="about-page" element={<About />} />
            <Route path="contact" element={<Contact />} />
            <Route path="privacy" element={<Privacy />} />
            <Route path="login" element={<Login />} />
            <Route path="profile" element={<Profile />} />
            {/* Product detail pages use the product ID. */}
            <Route path="product/:id" element={<ProductDetail />} />
            <Route path="*" element={<Pagenotfound />} />
        </Route>
    </Routes>
</BrowserRouter>
);

export default ecomRoute;