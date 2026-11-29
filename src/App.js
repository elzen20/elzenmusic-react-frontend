import items from "./menu";
import Header from "./layout/Header";
import Content from "./layout/Content";
import Footer from "./layout/Footer";
import { useLocation } from "react-router-dom";
import SeoMetadata from "./components/SeoMetadata";


function App(props) {
  const { children } = props;
  const location = useLocation();
  const pathname = location.pathname.replace(/\/+$/, "") || "/";
  const hideLayout =
    pathname === "/" || pathname === "/spotify-gate" ||
    pathname === "/red-ocean" || pathname === "/laurel-muse";
  
  return (
    <div>
      <SeoMetadata />
      {!hideLayout ? <Header items={items}></Header> : null}
      <Content body={children}></Content>
      {!hideLayout ? <Footer items={items}></Footer> : null}
    </div>
  );
}

export default App;
