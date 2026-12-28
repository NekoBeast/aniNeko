"use client";

import React from "react";
import Link from "next/link";
import styled from "styled-components";
import { Heart, Play } from "lucide-react";

const FooterWrapper = styled.footer`
  margin-top: 5rem;
  border-top: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.bgSecondary};
`;

const FooterInner = styled.div`
  max-width: 1320px;
  margin: 0 auto;
  padding: 2.5rem 1.25rem;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem;
`;

const BrandRow = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  max-width: 440px;
`;

const BrandTitle = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 800;
  font-size: 1.1rem;
`;

const BrandDot = styled.span`
  width: 26px;
  height: 26px;
  border-radius: 7px;
  background: ${({ theme }) => theme.colors.gradient};
  display: inline-flex;
  align-items: center;
  justify-content: center;
`;

const Note = styled.p`
  font-size: 0.85rem;
  color: ${({ theme }) => theme.colors.textMuted};
  line-height: 1.55;
`;

const Links = styled.div`
  display: flex;
  align-items: center;
  gap: 1.25rem;
  font-size: 0.9rem;
  color: ${({ theme }) => theme.colors.textMuted};

  a:hover {
    color: ${({ theme }) => theme.colors.text};
  }
`;

const Credit = styled.div`
  width: 100%;
  padding-top: 1.25rem;
  border-top: 1px solid ${({ theme }) => theme.colors.border};
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.5rem;
  font-size: 0.82rem;
  color: ${({ theme }) => theme.colors.textDim};
`;

const InlineHeart = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
`;

export default function Footer() {
  return (
    <FooterWrapper>
      <FooterInner>
        <BrandRow>
          <BrandTitle>
            <BrandDot>
              <Play size={13} fill="#fff" color="#fff" />
            </BrandDot>
            AniNeko
          </BrandTitle>
          <Note>
            A free, open-source anime &amp; animation streaming template built with Next.js
            and styled-components. Streams feature Creative Commons open movies.
          </Note>
        </BrandRow>

        <Links>
          <Link href="/">Home</Link>
          <Link href="/browse">Browse</Link>
          <Link href="/watchlist">Watchlist</Link>
        </Links>

        <Credit>
          <span>MIT Open Source &bull; Built for the community</span>
          <InlineHeart>
            Made with <Heart size={13} fill="#ec4899" color="#ec4899" /> using Next.js &amp;
            styled-components
          </InlineHeart>
        </Credit>
      </FooterInner>
    </FooterWrapper>
  );
}
