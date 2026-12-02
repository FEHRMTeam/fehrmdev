import React from 'react';

/*
  Turns marked sections of rendered markdown HTML into USWDS bordered accordions.

  In the markdown, put an accordion marker comment on the line directly above a level-2 heading:

    <!-- accordion -->
    ## 2025 Accomplishments

    * Item one

  The heading becomes the accordion button and everything after it becomes the accordion content,
  up to the next h1/h2 heading, the next accordion marker, an <!-- end accordion --> comment, or
  the end of the page. Unmarked h2 headings are left alone. Consecutive marked sections are grouped
  into a single accordion, and the first section of each accordion starts expanded.
*/

const MARKER = /<!--\s*accordion\s*-->/i;
const MARKED_HEADING = /^\s*<!--\s*accordion\s*-->\s*<h2[^>]*>([\s\S]*?)<\/h2>/i;
const SECTION_END = /<!--\s*(?:end\s+)?accordion\s*-->|<h[12][\s>]/i;
const END_MARKER = /^<!--\s*end\s+accordion\s*-->/i;

export const parseAccordionSections = (html) => {
  const segments = [];
  let remaining = html;

  const pushHtml = (chunk) => {
    if (!chunk.trim()) return;
    const last = segments[segments.length - 1];
    if (last && last.type === 'html') last.html += chunk;
    else segments.push({ type: 'html', html: chunk });
  };

  while (remaining.length) {
    const markerIndex = remaining.search(MARKER);
    if (markerIndex === -1) {
      pushHtml(remaining);
      break;
    }

    pushHtml(remaining.slice(0, markerIndex));
    remaining = remaining.slice(markerIndex);

    const heading = remaining.match(MARKED_HEADING);
    if (!heading) {
      // Marker not followed by an h2: leave the marker in place as plain HTML.
      const markerLength = remaining.match(MARKER)[0].length;
      pushHtml(remaining.slice(0, markerLength));
      remaining = remaining.slice(markerLength);
      continue;
    }

    remaining = remaining.slice(heading[0].length);
    const endIndex = remaining.search(SECTION_END);
    const body = endIndex === -1 ? remaining : remaining.slice(0, endIndex);
    remaining = endIndex === -1 ? '' : remaining.slice(endIndex);

    const item = { headingHtml: heading[1].trim(), bodyHtml: body };
    const last = segments[segments.length - 1];
    if (last && last.type === 'accordion') last.items.push(item);
    else segments.push({ type: 'accordion', items: [item] });

    const endMarker = remaining.match(END_MARKER);
    if (endMarker) remaining = remaining.slice(endMarker[0].length);
  }

  return segments;
};

const AccordionSections = ({ html, idPrefix = 'accordion-section' }) => {
  let itemCount = 0;

  return parseAccordionSections(html).map((segment, segmentIndex) => {
    if (segment.type === 'html') {
      return (
        <div
          key={segmentIndex}
          className="usa-prose"
          dangerouslySetInnerHTML={{ __html: segment.html }} />
      );
    }

    return (
      <div
        key={segmentIndex}
        className="usa-accordion usa-accordion--bordered accordion-sections"
        data-allow-multiple>
        {segment.items.map((item, itemIndex) => {
          const contentId = `${idPrefix}-${++itemCount}`;
          const isExpanded = itemIndex === 0;
          return (
            <React.Fragment key={contentId}>
              <h2 className="usa-accordion__heading">
                <button
                  type="button"
                  className="usa-accordion__button"
                  aria-expanded={isExpanded}
                  aria-controls={contentId}
                  dangerouslySetInnerHTML={{ __html: item.headingHtml }} />
              </h2>
              <div
                id={contentId}
                className="usa-accordion__content usa-prose"
                hidden={!isExpanded}
                dangerouslySetInnerHTML={{ __html: item.bodyHtml }} />
            </React.Fragment>
          );
        })}
      </div>
    );
  });
};

export default AccordionSections;
