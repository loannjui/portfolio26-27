// GROQ queries & reusable fragments
//
// Translated fields are stored in Sanity as one row per language:
//   title: [{ language: "en", value: "…" }, { language: "fr", value: "…" }]
// Every query takes a $lang parameter (added by useSanityQuery) and returns
// plain strings, in that language or in English when there is no translation.

import { DEFAULT_LANGUAGE } from "@/i18n/index.js";

/** Value of a translated field in $lang, falls back to the default language. */
export const t = (field) =>
  `coalesce(${field}[language == $lang][0].value, ${field}[language == "${DEFAULT_LANGUAGE}"][0].value)`;

/** Value of a translated field in the default language, to filter on it. */
const base = (field) => `${field}[language == "${DEFAULT_LANGUAGE}"][0].value`;

// Everything the image URL builder needs: the asset id to address the file,
// and the hotspot and crop the editor set in the Studio. Dimensions come
// along so the browser can reserve the space before the file lands.
export const IMAGE = `{
    "asset": asset->{
      _id,
      "dimensions": metadata.dimensions
    },
    hotspot,
    crop
  }`;

// Section content
export const SECTION_CONTENT = `
    content[]{
      _key,
      _type,
      _type == "textBlock" => {
        "title": ${t("title")},
        "content": ${t("content")}
      },
      _type == "reference" => {
        "image": @->image${IMAGE},
        "alt": ${t("@->alt")},
        "caption": ${t("@->caption")}
      },
      _type == "embed" => {
        url,
        aspectRatio,
        "title": ${t("title")},
        "caption": ${t("caption")}
      },
      _type == "button" => { "label": ${t("label")}, url },
      _type == "table" => {
        columns[]{ _key, "name": ${t("name")} },
        rows[]{
          _key,
          cells[]{
            _key,
            "value": ${t("value")},
            "image": image->image${IMAGE},
            "imageAlt": ${t("image->alt")},
            link{
              "type": reference->_type,
              "slug": reference->slug.current,
              url,
              newTab
            }
          }
        }
      }
    }`;

// Fields used by project thumbnails
export const PROJECT_CARD = `
  _id,
  "title": ${t("title")},
  "slug": slug.current,
  "cover": coverImage${IMAGE},
  date,
  endDate`;

// The "sections" array of a page
export const SECTIONS = `
  sections[]{
    _key,
    _type,
    "title": ${t("title")},
    "subtitle": ${t("subtitle")},
${SECTION_CONTENT},
    _type == "projectsSection" => {
      projects[]->{${PROJECT_CARD}
      }
    }
  }`;

// Home page with its sections
export const homeQuery = `
*[_type == "page" && slug.current == "/"][0]{
  "title": ${t("title")},${SECTIONS}
}`;

const pageSectionQuery = (slug, filter = "") => `
*[_type == "page" && slug.current == "${slug}"][0]
  .sections[_type == "section"${filter}][0]{
    _key,
    _type,
    "title": ${t("title")},
    "subtitle": ${t("subtitle")},
${SECTION_CONTENT}
  }`;

// About block shown on the home page
export const aboutHomeQuery = pageSectionQuery("about", ` && ${base("subtitle")} == "home"`);

// About hero shown on the about page
export const aboutHeroQuery = pageSectionQuery("about", ` && ${base("subtitle")} == "about_page"`);

export const whatICanDoQuery = pageSectionQuery("about", ` && ${base("title")} == "What I can do"`);

export const aboutProjectQuery = pageSectionQuery("about", ` && ${base("title")} == "This project"`);

// Contact page
export const contactQuery = pageSectionQuery("contact");

// 404 page, shown for any unknown URL
export const notFoundQuery = pageSectionQuery("404");

// Projects page
export const projectsQuery = pageSectionQuery("projects");

// Every project, newest first
export const allProjectsQuery = `
*[_type == "project"]|order(date desc){${PROJECT_CARD}
}`;

// Single image looked up by its title
export const mediaByTitleQuery = `
*[_type == "media" && title == $title][0]{
  "image": image${IMAGE},
  "alt": ${t("alt")}
}`;

// Single project with its sections, looked up by slug.
// A project only ever holds plain sections, never a projectsSection.
export const projectQuery = `
*[_type == "project" && slug.current == $slug][0]{${PROJECT_CARD},
  "excerpt": coalesce(${t("excerpt")}, ""),
  "externalUrl": coalesce(externalUrl, ""),
  "externalUrlLabel": coalesce(${t("externalUrlLabel")}, ""),
  "skills": coalesce(skills, []),
  "category": coalesce(category, ""),
  sections[]{
    _key,
    "title": ${t("title")},
    "subtitle": ${t("subtitle")},
${SECTION_CONTENT}
  }
}`;

// Navigation, with the logos
export const navQuery = `
*[_type == "nav"][0]{
  "logo": logo->image${IMAGE},
  "logoAlt": ${t("logo->alt")},
  "logoDark": logoDark->image${IMAGE},
  "logoDarkAlt": ${t("logoDark->alt")},
  items[defined(page->slug.current)]{
    _key,
    "label": coalesce(${t("label")}, ${t("page->title")}),
    "slug": page->slug.current
  }
}`;
