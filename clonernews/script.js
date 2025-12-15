const postsContainer = document.getElementById('posts');
const filters = document.querySelectorAll('#filters button');
const liveBanner = document.getElementById('live-banner');
const refreshBtn = document.getElementById('refreshBtn');
const feedView = document.getElementById('feed-view');
const postView = document.getElementById('post-view');
const postDetails = document.getElementById('post-details');
const postComments = document.getElementById('post-comments');
const backBtn = document.getElementById('backBtn');

let currentType = 'newstories';
let currentPostIds = [];
let currentIndex = 0;
const postsPerPage = 10;
let liveCheckInterval = null;

let pollPage = 0;
let pollTotalPages = 0;
const POLL_HITS_PER_PAGE = 100;

// Init
loadPosts(currentType);
setActiveFilterButton(currentType);

filters.forEach(btn => {
  btn.addEventListener('click', () => {
    const type = btn.dataset.type;
    if (type === currentType) return;
    currentType = type;
    setActiveFilterButton(type);
    resetFeed();
    loadPosts(type);

    if (postView.style.display !== 'none') {
      postView.style.display = 'none';
      feedView.style.display = 'block';
      postDetails.innerHTML = '';
      postComments.innerHTML = '';
      window.location.hash = '';
    }
  });
});

backBtn.addEventListener('click', () => {
  postView.style.display = 'none';
  feedView.style.display = 'block';
  postDetails.innerHTML = '';
  postComments.innerHTML = '';
  window.location.hash = '';
});

// Refresh
refreshBtn.addEventListener('click', () => {
  resetFeed();
  loadPosts(currentType);
  liveBanner.classList.add('hidden');
});

const throttle = (callback, delay = 0) => {
  let lastCall = 0;
  let timeoutId = null;
  let lastArgs;
  return (...args) => {
    const now = Date.now();
    const remaining = delay - (now - lastCall);
    lastArgs = args;
    if (remaining <= 0) {
      if (timeoutId) {
        clearTimeout(timeoutId);
        timeoutId = null;
      }
      lastCall = now;
      callback(...args);
    } else if (!timeoutId) {
      timeoutId = setTimeout(() => {
        lastCall = Date.now();
        timeoutId = null;
        callback(...lastArgs);
      }, remaining);
    }
  };
};

// Load more data
window.addEventListener("scroll", throttle(() => {
  if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 100) {
    displayPosts();
  }
}, 1000));

// UI helpers
function setActiveFilterButton(type) {
  filters.forEach(btn => {
    btn.classList.toggle('active', btn.dataset.type === type);
  });
}

function resetFeed() {
  postsContainer.innerHTML = '';
  currentIndex = 0;
  currentPostIds = [];
  liveBanner.classList.add('hidden');

  pollPage = 0;
  pollTotalPages = 0;
}

// Load post IDs
async function loadPosts(type) {
  if (type === 'polls') {
    const res = await fetch(`https://hn.algolia.com/api/v1/search_by_date?tags=poll&hitsPerPage=${POLL_HITS_PER_PAGE}&page=0`);
    const data = await res.json();
    currentPostIds = data.hits.map(hit => parseInt(hit.objectID));
    pollTotalPages = typeof data.nbPages === 'number' ? data.nbPages : 1;
    pollPage = 1;
  } else {
    currentPostIds = await fetchIds(type === 'jobs' ? 'jobstories' : type);
  }

  currentPostIds.sort((a, b) => b - a);
  displayPosts();

  if (liveCheckInterval) clearInterval(liveCheckInterval);
  liveCheckInterval = setInterval(checkForLiveUpdates, 5000);
}

async function fetchMorePollIdsIfNeeded() {
  if (currentType !== 'polls') return false;
  if (currentIndex + postsPerPage < currentPostIds.length) return false;

  if (pollPage < pollTotalPages) {
    const res = await fetch(`https://hn.algolia.com/api/v1/search_by_date?tags=poll&hitsPerPage=${POLL_HITS_PER_PAGE}&page=${pollPage}`);
    const data = await res.json();
    const moreIds = data.hits.map(hit => parseInt(hit.objectID));
    pollPage += 1;

    if (moreIds.length) {
      moreIds.sort((a, b) => b - a);
      currentPostIds = currentPostIds.concat(moreIds);
      return true;
    }
  }
  return false;
}

async function displayPosts() {
  if (currentType === 'polls') {
    await fetchMorePollIdsIfNeeded();
  }

  if (currentIndex >= currentPostIds.length) return;

  let renderedThisCall = 0;

  while (renderedThisCall < postsPerPage && currentIndex < currentPostIds.length) {
    if (currentType === 'polls' && currentIndex + postsPerPage > currentPostIds.length) {
      const extended = await fetchMorePollIdsIfNeeded();
      if (!extended && currentIndex >= currentPostIds.length) break;
    }

    const nextIds = currentPostIds.slice(currentIndex, currentIndex + postsPerPage);
    const items = await Promise.all(nextIds.map(id => fetchItem(id)));

    for (const item of items) {
      if (
        !item ||
        item.deleted ||
        item.dead ||
        (!item.title && !item.text && !item.url)
      ) continue;

      const postEl = createPostElement(item);
      postsContainer.appendChild(postEl);
      updateFeedCommentCount(item);
      renderedThisCall++;

      if (renderedThisCall >= postsPerPage) break;
    }

    currentIndex += nextIds.length;
  }
}

function createPostElement(item) {
  const postElement = document.createElement('div');
  postElement.classList.add('post');
  postElement.dataset.postId = item.id;

  const title = document.createElement('h3');
  title.innerHTML = `
  ${item.title
      ? `<a href="${item.url || '#'}" target="_blank" rel="noopener noreferrer">${item.title}</a>`
      : '(no title)'}
  <p><strong>By:</strong> ${item.by || "Unknown"}</p>
  <p><strong>Type:</strong> ${item.type}</p>
  <p><strong>Time:</strong> ${new Date(item.time * 1000).toLocaleString()}</p>
`;

  postElement.appendChild(title);

  const meta = document.createElement('p');
  meta.textContent = `By ${item.by} - ${new Date(item.time * 1000).toLocaleString()}`;
  postElement.appendChild(meta);

  const commentsBtn = document.createElement('button');
  commentsBtn.classList.add('comments-btn');
  commentsBtn.textContent = `View ${item.type === 'poll' ? 'Poll' : 'Comments'} (0)`;
  commentsBtn.addEventListener('click', () => {
    showPostWithComments(item.id);
  });
  postElement.appendChild(commentsBtn);

  return postElement;
}

async function updateFeedCommentCount(item) {
  const btn = postsContainer.querySelector(`[data-post-id="${item.id}"] .comments-btn`);
  if (!btn) return;
  if (!item.kids || !item.kids.length) {
    btn.textContent = `View ${item.type === 'poll' ? 'Poll' : 'Comments'} (0)`;
    return;
  }
  const top = await Promise.all(item.kids.map(id => fetchItem(id)));
  const count = top.filter(c => c && !c.deleted && !c.dead).length;
  btn.textContent = `View ${item.type === 'poll' ? 'Poll' : 'Comments'} (${count})`;
}

async function showPostWithComments(postId) {
  feedView.style.display = 'none';
  postView.style.display = 'block';
  window.location.hash = `post-${postId}`;

  const post = await fetchItem(postId);
  if (!post) {
    postDetails.innerHTML = '<p>Post not found.</p>';
    postComments.innerHTML = '';
    return;
  }

  const postUrl = post.url || `https://news.ycombinator.com/item?id=${post.id}`;
  postDetails.innerHTML = `
    <h2><a href="${postUrl}" target="_blank" rel="noopener noreferrer">${post.title || '(no title)'}</a></h2>
    <p>By ${post.by} - ${new Date(post.time * 1000).toLocaleString()}</p>
    ${post.text ? `<div class="post-text">${post.text}</div>` : ''}
  `;

  if (post.type === 'poll' && post.parts && post.parts.length) {
    const pollOptions = await Promise.all(post.parts.map(id => fetchItem(id)));
    const pollList = document.createElement('ul');
    pollList.classList.add('poll-options');

    pollOptions.forEach(opt => {
      if (!opt || (!opt.text && !opt.score)) return;
      const li = document.createElement('li');
      li.textContent = `${opt.text || 'Option'} — ${opt.score || 0} votes`;
      pollList.appendChild(li);
    });

    postDetails.appendChild(pollList);
  }

  postComments.innerHTML = '';
  if (post.kids && post.kids.length) {
    const added = await loadComments(post.kids, postComments);
    if (!added) {
      postComments.innerHTML = '<p>No comments.</p>';
    }
    const btn = postsContainer.querySelector(`[data-post-id="${postId}"] .comments-btn`);
    if (btn) btn.textContent = `View ${post.type === 'poll' ? 'Poll' : 'Comments'} (${added})`;
  } else {
    postComments.innerHTML = '<p>No comments.</p>';
    const btn = postsContainer.querySelector(`[data-post-id="${postId}"] .comments-btn`);
    if (btn) btn.textContent = `View ${post.type === 'poll' ? 'Poll' : 'Comments'} (0)`;
  }
}

async function loadComments(ids, container, level = 0) {
  const comments = await Promise.all(ids.map(id => fetchItem(id)));

  let appended = 0;

  comments
    .filter(c => c && !c.deleted && !c.dead)
    .sort((a, b) => (b?.time || 0) - (a?.time || 0))
    .forEach(async c => {
      const div = document.createElement('div');
      div.classList.add('comment');
      div.style.marginLeft = `${level * 15}px`;

      const author = c.by || 'Unknown';
      const timeStr = c.time ? new Date(c.time * 1000).toLocaleString() : 'Unknown time';
      const text = c.text || '';

      div.innerHTML = `<strong>${author}</strong> · <span class="comment-time">${timeStr}</span>: ${text}`;
      container.appendChild(div);
      appended++;

      if (c.kids) {
        const added = await loadComments(c.kids, container, level + 1);
        appended += added;
      }
    });

  return appended;
}

async function fetchIds(type) {
  try {
    const res = await fetch(`https://hacker-news.firebaseio.com/v0/${type}.json`);
    return await res.json();
  } catch {
    return [];
  }
}

async function fetchItem(id) {
  try {
    const res = await fetch(`https://hacker-news.firebaseio.com/v0/item/${id}.json`);
    return await res.json();
  } catch {
    return null;
  }
}

async function checkForLiveUpdates() {
  try {
    let newTopId;

    if (currentType === 'polls') {
      const res = await fetch(`https://hn.algolia.com/api/v1/search_by_date?tags=poll&hitsPerPage=1`);
      const data = await res.json();
      if (data.hits.length > 0) {
        newTopId = parseInt(data.hits[0].objectID);
      }
    } else {
      const type = currentType === 'jobs' ? 'jobstories' : currentType;
      const ids = await fetchIds(type);
      if (ids.length > 0) {
        newTopId = ids[0];
      }
    }

    if (newTopId && currentPostIds.length > 0 && newTopId > currentPostIds[0]) {
      liveBanner.classList.remove('hidden');
    }
  } catch {
  }
}
