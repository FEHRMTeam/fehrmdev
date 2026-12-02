/**
 * SEO component that queries for data with
 *  Gatsby's useStaticQuery React hook
 *
 * Render it from a page or template's Gatsby Head export, e.g.
 *   export const Head = ({ data }) => <SEO title={data.pageContent.frontmatter.title} />;
 *
 * See: https://www.gatsbyjs.com/docs/reference/built-in-components/gatsby-head/
 */

import React from 'react';
import PropTypes from 'prop-types';
import { useStaticQuery, graphql } from 'gatsby';

function SEO({ description = ``, lang = `en`, meta = [], title, image = null }) {
  const { site } = useStaticQuery(
    graphql`
      query {
        site {
          siteMetadata {
            title
            description
            author
            defaultImage: image
            siteUrl
          }
        }
      }
    `
  );

  const metaDescription = description;
  const siteImage = `${site.siteMetadata.siteUrl}${image || site.siteMetadata.defaultImage}`;

  const metaTags = [
    {
      name: `description`,
      content: metaDescription,
    },
    {
      property: `og:title`,
      content: title,
    },
    {
      property: `og:description`,
      content: metaDescription,
    },
    {
      property: `og:type`,
      content: `website`,
    },
    {
      property: `og:image`,
      content: siteImage,
    },
    {
      name: `twitter:card`,
      content: `summary`,
    },
    {
      name: `twitter:creator`,
      content: site.siteMetadata.author,
    },
    {
      name: `twitter:title`,
      content: title,
    },
    {
      name: `twitter:description`,
      content: metaDescription,
    },
  ].concat(meta);

  return (
    <>
      <html lang={lang} />
      <title>{`${title} | ${site.siteMetadata.title}`}</title>
      {metaTags.map(({ name, property, content }) => (
        <meta key={name || property} name={name} property={property} content={content} />
      ))}
    </>
  );
}

SEO.propTypes = {
  description: PropTypes.string,
  lang: PropTypes.string,
  meta: PropTypes.arrayOf(PropTypes.object),
  title: PropTypes.string.isRequired,
  image: PropTypes.string,
};

export default SEO;
