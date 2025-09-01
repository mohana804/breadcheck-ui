'use client';
import React, { useEffect } from 'react';

import { Flex } from 'antd';
import { SegmentedValue } from 'antd/es/segmented';
import { isEmpty, map } from 'lodash';

import Collapse from '../custom/Collapse';
import Segmented from '../custom/Segmented';
import { Title } from '../custom/Typography';

type Props = {
  initialSection?: string | null;
  sections: string[];
  titles: React.ReactNode[];
  children: React.ReactNode[];
  isDynamic?: boolean;
  expandSections?: string[];
};

const ScrollSpy: React.FC<Props> = ({
  sections,
  expandSections,
  titles,
  initialSection,
  children,
  isDynamic = false
}) => {
  const [active, setActive] = React.useState('');
  const [formattedSections, setFormattedSections] = React.useState<string[]>([]);

  useEffect(() => {
    setFormattedSections(map(sections, (sec) => sec));
  }, [sections]);

  const handleScroll = () => {
    const container = document.querySelector('.section-wrapper') as HTMLElement;
    if (container) {
      // eslint-disable-next-line no-undef
      const sectionElements = document.querySelectorAll('.section') as NodeListOf<HTMLElement>;
      const scrollPosition = container.scrollTop;
      sectionElements.forEach((section) => {
        // Adjusted for navbar height
        const top = section.offsetTop - container.offsetTop - 30;
        const id = section.getAttribute('id');

        if (id && scrollPosition >= top && scrollPosition < top + section.offsetHeight) {
          setActive(id);
        }
      });
    }
  };

  const scrollToSection = (id: string) => {
    const section = document.getElementById(id);
    const container = document.querySelector('.section-wrapper') as HTMLElement;
    container.removeEventListener('scroll', handleScroll);
    if (section && container) {
      const offsetTop = section.offsetTop - container.offsetTop;
      container.scrollTo({
        behavior: 'smooth',
        // block: 'center',
        top: offsetTop
      });
      setTimeout(() => {
        container.addEventListener('scroll', handleScroll);
      }, 1000);
    }
  };

  React.useEffect(() => {
    const container = document.querySelector('.section-wrapper') as HTMLElement;
    if (container) {
      container.addEventListener('scroll', handleScroll);
      return () => {
        container.removeEventListener('scroll', handleScroll);
      };
    }
  }, []);

  React.useEffect(() => {
    setActive(initialSection || formattedSections[0]);
  }, [initialSection, formattedSections]);

  const handleChangeTab = (value: SegmentedValue) => {
    scrollToSection(value as string);
  };

  return (
    <Flex vertical className="h-full gap-2">
      <Flex justify="center">
        <Segmented size="large" value={active} options={formattedSections} onChange={handleChangeTab} />
      </Flex>

      <div
        style={{ height: 'calc(100% - 43px)' }}
        className={`pr-2 section-wrapper ${isDynamic ? '' : 'overflow-auto'}`}
      >
        {children.map((child, index) => (
          <div
            key={formattedSections[index]}
            className={`section ${index < children.length - 1 ? 'mb-4' : 'mb-2'}`}
            style={{ minHeight: index === children.length - 1 && !isDynamic ? 'calc(100%)' : '' }}
            id={formattedSections[index]}
          >
            {
              <Collapse
                isBoxStyle={true}
                defaultActiveKey={isEmpty(expandSections) ? formattedSections : expandSections}
                expandIconPosition={'end'}
                items={[
                  {
                    key: formattedSections[index],
                    label: typeof titles[index] == 'string' ? <Title>{titles[index]}</Title> : titles[index],
                    children: child
                  }
                ]}
              />
            }
          </div>
        ))}
      </div>
    </Flex>
  );
};

export default ScrollSpy;
