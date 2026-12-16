import { Routes, Route } from "react-router-dom";
import Header from "./components/Header";
import Footer from "./components/Footer";
import HomePage from "./pages/HomePage";
import ArticlesPage from "./pages/ArticlesPage";
import ArticleDetailPage from "./pages/ArticleDetailPage";
import CategoryPage from "./pages/CategoryPage";
import CountriesPage from "./pages/CountriesPage";
import CountryPage from "./pages/CountryPage";                       // now the NEW CountryPage.jsx
import { AboutPage, HealthNewsPage, EditorialPolicyPage, DisclaimerPage, ContactPage } from "./pages/StaticPages"; // ExpertsPage removed
import HealthTopicsPage from "./pages/HealthTopicsPage";
// ---- NEW imports ----
import DoctorsOpinionsPage from "./pages/DoctorsOpinionsPage";
import { GeneralResourcesPage } from "./pages/ResourcesPages";
import PhdResourcesPage from "./pages/PhdResourcesPage";
import JournalResourcesPage from "./pages/JournalResourcesPage";
import ResourceDetailPage from "./pages/ResourceDetailPage";

import { PrivacyPolicyPage, CookiePolicyPage, TermsPage, MedicalReviewPolicyPage, WriteForUsPage, ContributorsPage } from "./pages/PolicyPages";
import AuthPage from "./pages/AuthPage";
import { ContentProvider } from "./context/ContentContext";
import { RegionProvider } from "./context/RegionContext";
import { AuthProvider } from "./context/AuthContext";
import SiteSeo from "./components/SiteSeo";

function NotFound(){return <main className="mx-auto w-[calc(100%-2rem)] max-w-[1400px] lg:w-[calc(100%-4rem)] py-12 max-md:py-8"><div className="rounded-xl border border-dashed border-[#cbd9df] p-10 text-center text-[#34445d]"><h1>Page not found</h1><p>The page may have moved. Explore the health library instead.</p><a href="/">Go to home</a></div></main>}

export default function App(){
  return <ContentProvider>
    <RegionProvider>
    <AuthProvider>
      {/* SEO Meta Tags, GTM, Ahrefs, Microsoft Verification */}
          <SiteSeo />
    <Header/>
    <Routes>
    <Route path="/" element={<HomePage/>}/>
    <Route path="/articles/" element={<ArticlesPage/>}/>
    <Route path="/article/:slug/" element={<ArticleDetailPage/>}/>
    <Route path="/health/" element={<HealthTopicsPage/>}/>
    <Route path="/countries/" element={<CountriesPage/>}/>
    <Route path="/countries/:slug/" element={<CountryPage/>}/>
    <Route path="/health-news/" element={<HealthNewsPage/>}/>
    <Route path="/doctors-opinions/" element={<DoctorsOpinionsPage/>}/>
    
    <Route path="/phd-resources/" element={<PhdResourcesPage/>}/>
    <Route path="/general-resources/" element={<GeneralResourcesPage/>}/>
    <Route path="/resources/" element={<JournalResourcesPage/>}/>
    <Route path="/resources/:slug/" element={<ResourceDetailPage/>}/>

    <Route path="/login/" element={<AuthPage mode="login"/>}/>
    <Route path="/register/" element={<AuthPage mode="register"/>}/>
    <Route path="/about/" element={<AboutPage/>}/>
    <Route path="/editorial-policy/" element={<EditorialPolicyPage/>}/>
    <Route path="/medical-review-policy/" element={<MedicalReviewPolicyPage/>}/>
    <Route path="/medical-disclaimer/" element={<DisclaimerPage/>}/>
    <Route path="/privacy-policy/" element={<PrivacyPolicyPage/>}/>
    <Route path="/cookie-policy/" element={<CookiePolicyPage/>}/>
    <Route path="/terms-and-conditions/" element={<TermsPage/>}/>
    <Route path="/write-for-us/" element={<WriteForUsPage/>}/>
    <Route path="/contributors/" element={<ContributorsPage/>}/>
    <Route path="/contact/" element={<ContactPage/>}/>
    <Route path="/:slug/" element={<CategoryPage />} />
    <Route path="*" element={<NotFound/>}/>
  </Routes><Footer/></AuthProvider></RegionProvider></ContentProvider>;
}









// import { Routes, Route } from "react-router-dom";
// import Header from "./components/Header";
// import Footer from "./components/Footer";
// import HomePage from "./pages/HomePage";
// import ArticlesPage from "./pages/ArticlesPage";
// import ArticleDetailPage from "./pages/ArticleDetailPage";
// import CategoryPage from "./pages/CategoryPage";
// import CountriesPage from "./pages/CountriesPage";
// import CountryPage from "./pages/CountryPage";                       // now the NEW CountryPage.jsx
// import { AboutPage, HealthNewsPage, EditorialPolicyPage, DisclaimerPage, ContactPage } from "./pages/StaticPages"; // ExpertsPage removed
// import HealthTopicsPage from "./pages/HealthTopicsPage";
// // ---- NEW imports ----
// import DoctorsOpinionsPage from "./pages/DoctorsOpinionsPage";
// import { PhdResourcesPage, GeneralResourcesPage } from "./pages/ResourcesPages";
// import ResourcesHubPage from "./pages/ResourcesHubPage";
// import ResourceDetailPage from "./pages/ResourceDetailPage";

// import { PrivacyPolicyPage, CookiePolicyPage, TermsPage, MedicalReviewPolicyPage, WriteForUsPage, ContributorsPage } from "./pages/PolicyPages";
// import AuthPage from "./pages/AuthPage";
// import { ContentProvider } from "./context/ContentContext";
// import { RegionProvider } from "./context/RegionContext";
// import { AuthProvider } from "./context/AuthContext";

// function NotFound(){return <main className="mx-auto w-[calc(100%-2rem)] max-w-[1400px] lg:w-[calc(100%-4rem)] py-12 max-md:py-8"><div className="rounded-xl border border-dashed border-[#cbd9df] p-10 text-center text-[#34445d]"><h1>Page not found</h1><p>The page may have moved. Explore the health library instead.</p><a href="/">Go to home</a></div></main>}

// export default function App(){
//   return <ContentProvider><RegionProvider><AuthProvider><Header/><Routes>
//     <Route path="/" element={<HomePage/>}/>
//     <Route path="/articles/" element={<ArticlesPage/>}/>
//     <Route path="/article/:slug/" element={<ArticleDetailPage/>}/>
//     <Route path="/health/" element={<HealthTopicsPage/>}/>
//     <Route path="/countries/" element={<CountriesPage/>}/>
//     <Route path="/countries/:slug/" element={<CountryPage/>}/>
//     <Route path="/health-news/" element={<HealthNewsPage/>}/>
//     <Route path="/doctors-opinions/" element={<DoctorsOpinionsPage/>}/>
    
//     <Route path="/phd-resources/" element={<PhdResourcesPage/>}/>
//     <Route path="/general-resources/" element={<GeneralResourcesPage/>}/>
//     <Route path="/resources/" element={<ResourcesHubPage/>}/>
//     <Route path="/resources/:slug/" element={<ResourceDetailPage/>}/>

//     <Route path="/login/" element={<AuthPage mode="login"/>}/>
//     <Route path="/register/" element={<AuthPage mode="register"/>}/>
//     <Route path="/about/" element={<AboutPage/>}/>
//     <Route path="/editorial-policy/" element={<EditorialPolicyPage/>}/>
//     <Route path="/medical-review-policy/" element={<MedicalReviewPolicyPage/>}/>
//     <Route path="/medical-disclaimer/" element={<DisclaimerPage/>}/>
//     <Route path="/privacy-policy/" element={<PrivacyPolicyPage/>}/>
//     <Route path="/cookie-policy/" element={<CookiePolicyPage/>}/>
//     <Route path="/terms-and-conditions/" element={<TermsPage/>}/>
//     <Route path="/write-for-us/" element={<WriteForUsPage/>}/>
//     <Route path="/contributors/" element={<ContributorsPage/>}/>
//     <Route path="/contact/" element={<ContactPage/>}/>
//     <Route path="/:slug/" element={<CategoryPage />} />
//     <Route path="*" element={<NotFound/>}/>
//   </Routes><Footer/></AuthProvider></RegionProvider></ContentProvider>;
// }










