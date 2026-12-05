export interface ExtractedContentItem {
  id: string;
  element: HTMLElement;
  text: string;
  type: 'post' | 'comment' | 'reply';
  author?: string;
}

export interface IPlatformAdapter {
  readonly platform: 'reddit' | 'youtube' | 'bluesky';
  isApplicable(url: string): boolean;
  extractContentItems(): ExtractedContentItem[];
  getItemKey(item: ExtractedContentItem): string;
}

export class RedditAdapter implements IPlatformAdapter {
  readonly platform = 'reddit' as const;

  isApplicable(url: string): boolean {
    return /https?:\/\/(www\.|old\.|new\.|sh\.)?reddit\.com/i.test(url);
  }

  extractContentItems(): ExtractedContentItem[] {
    const items: ExtractedContentItem[] = [];

    // Modern Reddit (shreddit & redesign):
    // 1. Shreddit posts
    const shredditPosts = document.querySelectorAll('shreddit-post, article');
    shredditPosts.forEach((post) => {
      const el = post as HTMLElement;
      if (el.dataset.cyberguardScanned) return;

      const titleEl = el.querySelector('[slot="title"], h1, h2, h3, a[data-click-id="body"]');
      const bodyEl = el.querySelector('[slot="text-body"], div[data-click-id="text"], .text-neutral-content');
      const title = titleEl?.textContent?.trim() || '';
      const body = bodyEl?.textContent?.trim() || '';
      const text = `${title} ${body}`.trim();

      if (text.length > 5) {
        const id = el.id || el.getAttribute('permalink') || `reddit-post-${Math.random().toString(36).substring(2, 8)}`;
        const targetElement = (bodyEl as HTMLElement) || (titleEl as HTMLElement) || el;
        items.push({
          id,
          element: targetElement,
          text,
          type: 'post'
        });
      }
    });

    // 2. Shreddit comments & legacy comment trees
    const commentSelectors = [
      'shreddit-comment',
      'div[data-testid="comment"]',
      'div.comment',
      'div[id^="t1_"]'
    ];

    const commentElements = document.querySelectorAll(commentSelectors.join(', '));
    commentElements.forEach((comment) => {
      const el = comment as HTMLElement;
      if (el.dataset.cyberguardScanned) return;

      // Extract comment body paragraph or slot
      const bodyEl = el.querySelector('-post-rtjson-content, p, [slot="comment"], div.entry div.usertext-body');
      const text = bodyEl?.textContent?.trim() || '';

      if (text.length > 3) {
        const id = el.id || el.getAttribute('thingid') || `reddit-comment-${Math.random().toString(36).substring(2, 8)}`;
        const targetElement = (bodyEl as HTMLElement) || el;
        items.push({
          id,
          element: targetElement,
          text,
          type: 'comment'
        });
      }
    });

    return items;
  }

  getItemKey(item: ExtractedContentItem): string {
    return `reddit:${item.id}:${item.text.slice(0, 32)}`;
  }
}

export class YouTubeAdapter implements IPlatformAdapter {
  readonly platform = 'youtube' as const;

  isApplicable(url: string): boolean {
    return /https?:\/\/(www\.)?youtube\.com\/(watch|shorts)/i.test(url);
  }

  extractContentItems(): ExtractedContentItem[] {
    const items: ExtractedContentItem[] = [];

    // YouTube modern desktop comments:
    // ytd-comment-thread-renderer: top-level comment thread
    // ytd-comment-view-model or ytd-comment-renderer: actual comment element
    const commentRenderers = document.querySelectorAll(
      'ytd-comment-view-model, ytd-comment-renderer, yt-attributed-string#content-text, #content-text'
    );

    commentRenderers.forEach((el) => {
      const element = el as HTMLElement;
      if (element.dataset.cyberguardScanned) return;

      // Ensure we target the actual content text node or container
      let textEl: HTMLElement | null = element;
      if (element.tagName.toLowerCase() !== 'yt-attributed-string' && element.id !== 'content-text') {
        textEl = element.querySelector('#content-text, yt-attributed-string');
      }

      const text = textEl?.textContent?.trim() || element.textContent?.trim() || '';

      // Skip empty, short, or UI action buttons
      if (text.length > 3) {
        const target = textEl || element;
        // Avoid adding the exact same element twice
        if (!target.dataset.cyberguardScanned) {
          const id =
            element.closest('ytd-comment-thread-renderer')?.id ||
            element.getAttribute('id') ||
            `yt-${Math.random().toString(36).substring(2, 8)}`;

          items.push({
            id,
            element: target,
            text,
            type: 'comment'
          });
        }
      }
    });

    return items;
  }

  getItemKey(item: ExtractedContentItem): string {
    return `yt:${item.id}:${item.text.slice(0, 32)}`;
  }
}

export class BlueskyAdapter implements IPlatformAdapter {
  readonly platform = 'bluesky' as const;

  isApplicable(url: string): boolean {
    return /https?:\/\/(www\.)?(bsky\.app|staging\.bsky\.app)/i.test(url);
  }

  extractContentItems(): ExtractedContentItem[] {
    const items: ExtractedContentItem[] = [];

    // Bluesky web DOM selectors:
    // Posts and replies typically expose [data-testid="postText"] or contain text within feeds
    const selectors = [
      'div[data-testid="postText"]',
      'div[data-testid*="post-thread-item"] [data-testid="postText"]',
      'div[data-testid*="feedItem"] [data-testid="postText"]',
      'div[dir="auto"][style*="word-wrap: break-word"]'
    ];

    const elements = document.querySelectorAll(selectors.join(', '));
    elements.forEach((el) => {
      const element = el as HTMLElement;
      if (element.dataset.cyberguardScanned) return;

      const text = element.textContent?.trim() || '';
      if (text.length > 3) {
        // Find ancestor post container if available for ID
        const postContainer = element.closest('div[data-testid*="post"]') as HTMLElement | null;
        const id = postContainer?.id || `bsky-${Math.random().toString(36).substring(2, 8)}`;

        items.push({
          id,
          element,
          text,
          type: 'post'
        });
      }
    });

    return items;
  }

  getItemKey(item: ExtractedContentItem): string {
    return `bsky:${item.id}:${item.text.slice(0, 32)}`;
  }
}
