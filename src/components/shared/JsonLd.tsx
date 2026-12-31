import { IStructuredData } from '../../utils/seo';

interface IJsonLdProps {
  data: IStructuredData;
  id?: string;
}

/**
 * Structured data for the page it is rendered on. It sits in the body, where
 * crawlers read it the same way, so it pre-renders and unmounts with the page.
 */
const JsonLd = ({ data, id }: IJsonLdProps) => (
  <script
    id={id}
    type="application/ld+json"
    // Escaping "<" keeps a "</script>" inside the data from closing the tag.
    dangerouslySetInnerHTML={{
      __html: JSON.stringify(data).replace(/</g, '\\u003c'),
    }}
  />
);

export default JsonLd;
