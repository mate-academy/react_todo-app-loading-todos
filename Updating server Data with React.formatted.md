Оновлення даних на сервері
У цьому уроці ти дізнаєшся, як оновлювати дані на сервері. Для цього ми реалізуємо систему керування повідомленнями користувача.

Стартовий код
Ми будемо використовувати компоненти з минулого уроку з невеликими змінами. На сторінці ми будемо показувати UserPosts для одного користувача:

```tsx
import { UserPosts } from './components/UserPosts';

export const App = () => (
  <div className="section py-5">
    <UserPosts userId={11} />
  </div>
```

);

В компоненті UserPosts ми завантажуємо повідомлення обраного користувача (враховуючі усі можливі стани) та додаємо можливість обирати одне з них:

```tsx
export const UserPosts = ({ userId }: { userId: number }) => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);

  function loadPosts() {
    setLoading(true);

    getUserPosts(userId)
      .then(setPosts)
      .catch(() => setErrorMessage('Try again later'))
      .finally(() => setLoading(false));
  }

  useEffect(loadPosts, [userId]);

  return (
    <div className="box">
      <h2 className="title is-4">User {userId} Posts</h2>

      {loading && <Loader />}

      {!loading && errorMessage && (
        <p className="notification is-danger">{errorMessage}</p>
      )}

      {!loading && (
        <>
          {posts.length === 0 && <p>There are no posts yet!</p>}

          {posts.length > 0 && (
            <PostList
              posts={posts}
              selectedPostId={selectedPost?.id}
              onSelect={setSelectedPost}
            />
          )}
        </>
      )}
    </div>
  );
};
```

В компоненті PostList в нас є таблиця з кнопками для редагування та видалення повідомлень:

```tsx
import { Post } from '../types/Post';
import cn from 'classnames';

type Props = {
  posts: Post[];
  selectedPostId?: number;
  onDelete?: (postId: number) => void;
  onSelect?: (post: Post) => void;
};

export const PostList = ({
  posts,
  selectedPostId,
  onDelete = () => {},
  onSelect = () => {},
}: Props) => (
  <table className="table is-striped is-narrow">
    <thead>
      <tr className="has-background-link-light">
        <th>#</th>
        <th>Title</th>
        <th></th>
        <th></th>
      </tr>
    </thead>

    <tbody>
      {posts.map(post => (
        <tr
          key={post.id}
          className={cn({ 'has-background-info': selectedPostId === post.id })}
        >
          <td>{post.id}</td>
          <td>{post.title}</td>
          <td>
            <button
              className="icon button is-inverted is-info"
              onClick={() => onSelect(post)}
            >
              <i className="fas fa-pen"></i>
            </button>
          </td>
          <td>
            <button
              className="icon button is-inverted is-danger"
              onClick={() => onDelete(post.id)}
            >
              <i className="fas fa-xmark"></i>
            </button>
          </td>
        </tr>
      ))}
    </tbody>
  </table>
```

);

Видалення повідомлень
Для початку реалізуємо видалення повідомлень. Для цього в компоненті UserPosts створимо функцію deletePost і передамо її в PostList:

```tsx
function deletePost(postId: number) {
  setPosts(currentPosts => currentPosts.filter(post => post.id !== postId));
}

<PostList
  ...
  onDelete={deletePost}
```

/>

Тепер при натисканні на x повідомлення зникає зі списку. Але при перезавантаженні сторінки воно з'являється знову, бо воно залишилося на сервері.

В документації до нашого API написано, що для видалення повідомлень з сервера ми маємо відправити запит методом DELETE за адресою /posts/:id (замість :id треба підставити id повідомлення, що видаляється). Почнемо з удосконалення httpClient. Зараз ми маємо там тільки функцію getData:

```tsx
const BASE_URL = 'https://mate.academy/students-api';

export function getData<T>(url: string): Promise<T> {
  return fetch(BASE_URL + url)
    .then(response => {
      if (response.ok) {
        return response.json();
      }

      throw new Error(`Failed to load data from ${url}`);
    });
}
```

Додамо функцію deleteData:

```tsx
export function deleteData<T>(url: string): Promise<T> {
  return fetch(BASE_URL + url, { method: 'DELETE' }) // додали об'єкт з параметрами запиту
    .then(response => {
      if (response.ok) {
        return response.json();
      }

      throw new Error(`Failed to delete data from ${url}`);
    });
}
```

Ці дві функції дуже схожі, тільки при видаленні ми передаємо до fetch об'єкт з параметрами запиту, де вказуємо метод DELETE. Щоб уникнути дублювання, ми створимо функцію request:

```tsx
function request<T>(url: string, method = 'GET'): Promise<T> {
  return fetch(BASE_URL + url, { method })
    .then(response => {
      if (response.ok) {
        return response.json();
      }

      throw new Error(`Failed to ${method} ${url}`);
    });
}
```

І тепер експортуємо об'єкт з методами get та delete замість наших функцій:

```tsx
export const client = {
  get: <T>(url: string) => request<T>(url),
  delete: <T>(url: string) => request<T>(url, 'DELETE'),
};
```

Тепер виправимо services/post.service.ts:

```tsx
import { Post } from '../types';
import { client } from '../utils/httpClient';

export function getPosts() {
  return client.get<Post[]>('/posts');
}

export function getUserPosts(userId: number) {
  return client.get<Post[]>(`/posts?userId=${userId}`);
}

export function deletePost(postId: number) {
  return client.delete(`/posts/${postId}`);
}
```

Аналогічно треба зробити і для services/user.service.ts:

```tsx
import { User } from '../types';
import { client } from '../utils/httpClient';

export const getUsers = () => {
  return client.get<User[]>('/users')
    .then(users => users.slice(0, 10)); 
};
```

Тепер використаємо deletePost в компоненті UserPosts. Ми вже маємо в компоненті функцію, яка називається deletePost. Вона використовується як обробник onDelete на PostList. Тож щоб уникнути конфлікту імен, ми імпортуємо весь postService замість окремих функцій:

```tsx
import * as postService from '../services/post.service';

// ... 

function loadPosts() {
  setLoading(true);

  postService.getUserPosts(userId)
    // ...
}

// ...

function deletePost(postId: number) {
  postService.deletePost(postId)
    .then(() => {
      setPosts(currentPosts => currentPosts.filter(post => post.id !== postId));
    });
}

// ...
```

Тепер повідомлення видаляється і на сервері.

Додавання нових повідомлень
Для додавання нових повідомлень ми створимо функцію addPost в компоненті UserPosts:

```tsx
function addPost(post: Post) {
  setPosts(currentPosts => {
    const maxId = Math.max(...currentPosts.map(post => post.id));

    return [...currentPosts, { ...post, id: maxId + 1 }];
  });
}
```

І додамо одразу після PostList форму:

```tsx
<hr />
<PostForm
  // будемо показувати тільки поточного користувача
  users={users.filter(user => user.id === userId)}
  onSubmit={addPost}
```

/>

Користувачі потрібні для <select> у формі, тож ми маємо їх попередньо завантажити:

```tsx
export const UserPosts = ({ userId }: { userId: number }) => {
  // ...
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    getUsers().then(setUsers);
  }, []);
  // ...
}
```

Тепер розглянемо компонент PostForm. В ньому нам потрібна форма з трьома полями title, userId та body. Тож додамо все необхідне крок за кроком:

```tsx
import { useState } from 'react';
import cn from 'classnames';
import { User, Post } from '../types';

type Props = {
  onSubmit: (post: Post) => void;
  users: User[];
};

export function PostForm ({ onSubmit, users }: Props) {
  // ...
};
```

Тепер створюємо змінні для значень та помилок:

```tsx
const [title, setTitle] = useState('');
const [titleError, setTitleError] = useState('');

const [userId, setUserId] = useState(0);
const [userIdError, setUserIdError] = useState('');

const [body, setBody] = useState('');
const [bodyError, setBodyError] = useState('');
```

Далі додаємо обробники подій:

```tsx
const handleTitleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
  setTitle(event.target.value);
  setTitleError('');
};

const handleUserIdChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
  setUserId(+event.target.value);
  setUserIdError('');
};

const handleBodyChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
  setBody(event.target.value);
  setBodyError('');
};

const handleSubmit = (event: React.FormEvent) => {
  event.preventDefault();

  if (!title) setTitleError('Please enter a title');
  if (!userId) setUserIdError('Please select a user');
  if (!body) setBodyError('Please enter some text');
  if (!title || !userId || !body) return;

  onSubmit({ id: 0, title, userId, body });
};
```

Тепер переходимо до TSX:

```tsx
return (
  <form onSubmit={handleSubmit}>
    <h2 className="title is-5">Create a post</h2>

    ...

    <div className="buttons">
      <button type="submit" className="button is-link">
        Create
      </button>

      <button type="reset" className="button is-link is-light">
        Cancel
      </button>
    </div>
  </form>
```

);

Спочатку вставляємо поле для title:

```tsx
<div className="field">
  <label className="label" htmlFor="post-title">
    Title
  </label>

  <div className={cn('control', { 'has-icons-right': titleError })}>
    <input
      id="post-title"
      className={cn('input', { 'is-danger': titleError })}
      type="text"
      placeholder="Enter title"
      value={title}
      onChange={handleTitleChange}
    />

    {titleError && (
      <span className="icon is-small is-right">
        <i className="fas fa-exclamation-triangle has-text-danger"></i>
      </span>
    )}
  </div>

  {titleError && <p className="help is-danger">{titleError}</p>}
</div>
```

Далі <select> для вибору userId:

```tsx
<div className="field">
  <label className="label" htmlFor="post-user-id">
    User
  </label>

  <div className="control has-icons-left">
    <div className={cn('select', { 'is-danger': userIdError })}>
      <select
        id="post-user-id"
        value={userId}
        onChange={handleUserIdChange}
      >
        <option value="0" disabled>Select a user</option>

        {users.map(user => (
          <option value={user.id} key={user.id}>
            {user.name}
          </option>
        ))}
      </select>
    </div>

    <span className="icon is-small is-left">
      <i className="fas fa-user"></i>
    </span>
  </div>

  {userIdError && <p className="help is-danger">{userIdError}</p>}
</div>
```

І також <textarea> для body:

```tsx
<div className="field">
  <label className="label">Message</label>

  <div className="control">
    <textarea
      className={cn('textarea', { 'is-danger': bodyError })}
      placeholder="At least 5 characters"
      value={body}
      onChange={handleBodyChange}
    ></textarea>
  </div>

  {bodyError && <p className="help is-danger">{bodyError}</p>}
</div>
```

Тепер після вводу даних і відправки форми, в списку з'явиться нове повідомлення. Але воно одразу зникає при перезавантаженні сторінки.

Збереження нових повідомлень на сервері
Ми маємо відправляти дані на сервер. В нашому API для створення нового елемента треба відправити запит методом POST. Дані ми надсилатимемо в тілі запиту. Для початку оновимо httpClient:

```tsx
const BASE_URL = 'https://mate.academy/students-api';

function request<TResponse, TData = never>(
  url: string,
  method = 'GET',
  data?: TData,
```

): Promise<TResponse> {

```tsx
  const options: RequestInit = { method };

  if (data !== undefined) {
    options.body = JSON.stringify(data);
    options.headers = {
      'Content-Type': 'application/json; charset=utf-8',
    };
  }

  return fetch(BASE_URL + url, options)
    .then(response => {
      if (response.ok) {
        return response.json();
      }

      throw new Error(`Failed to ${method} ${url}`);
    });
}

export const client = {
  get: <T>(url: string) => request<T>(url),
  delete: <T>(url: string) => request<T>(url, 'DELETE'),
  post: <TResponse, TData>(url: string, data: TData) =>
    request<TResponse, TData>(url, 'POST', data),
};
```

У функції request ми використовуємо два параметри типу: TResponse описує відповідь сервера, а TData — дані, які передаємо в тілі запиту. Для post та patch ці типи задаються окремо. Тип TData за замовчуванням — never, тому для викликів request без тіла достатньо вказати лише тип відповіді.

Дані на сервер треба відправляти у форматі JSON. Для цього ми використовуємо JSON.stringify для тіла запиту. Крім того ми додаємо заголовок Content-Type, повідомляючи сервер, що ми надсилаємо дані саме в форматі JSON використовуючи кодування utf-8.

Тепер додамо метод addPost до services/post.service.ts:

```tsx
export function addPost({ title, userId, body }: Omit<Post, 'id'>) {
  return client.post<Post, Omit<Post, 'id'>>('/posts', { title, userId, body });
}
```

id сервер додасть сам. Тип Omit<Post, 'id'> описує дані нового повідомлення без id.

І використаємо його у функції addPost компонента UserPosts:

```tsx
function addPost({ title, userId, body }: Post) {
  postService.addPost({ title, userId, body })
    .then(newPost => {
      setPosts(currentPosts => [...currentPosts, newPost]);
    });
}
```

Тепер повідомлення зберігаються на сервері.

Редагування повідомлень
Для редагування повідомлень створимо функцію updatePost:

```tsx
function updatePost(updatedPost: Post) {
  setPosts(currentPosts => {
    return currentPosts.map(
      post => post.id === updatedPost.id ? updatedPost : post,
    );
  });
}
```

Тепер модифікуємо PostForm:

```tsx
<PostForm
  key={selectedPost?.id} // щоб форма очищалась при виборі іншого повідомлення
  post={selectedPost}
  onSubmit={selectedPost ? updatePost : addPost}
  users={users.filter(user => user.id === userId)}
```

/>

```tsx
import { useState } from 'react';
import cn from 'classnames';
import { User, Post } from '../types';

type Props = {
  onSubmit: (post: Post) => void;
  users: User[];
  post?: Post | null;
};

export function PostForm({ onSubmit, users, post }: Props) {
  const [title, setTitle] = useState(post?.title || '');
  const [userId, setUserId] = useState(post?.userId || 0);
  const [body, setBody] = useState(post?.body || '');

  // ...

  return (
    <form onSubmit={handleSubmit}>
      <h2 className="title is-5">
        {post ? `Update Post #${post.id}` : 'Create Post'}
      </h2>

      ...

      <div className="buttons">
        <button type="submit" className="button is-link">
          {post ? 'Save' : 'Create'}
        </button>

        <button type="reset" className="button is-link is-light">
          Cancel
        </button>
      </div>
    </form>
  );
}
```

Щоб зміни зберігалися на сервері, треба відправити дані методом PATCH за адресою, що містить id обраного повідомлення. Тож додамо нові методи до httpClient та postService:

```tsx
export const client = {
  get: <T>(url: string) => request<T>(url),
  delete: <T>(url: string) => request<T>(url, 'DELETE'),
  post: <TResponse, TData>(url: string, data: TData) =>
    request<TResponse, TData>(url, 'POST', data),
  patch: <TResponse, TData>(url: string, data: TData) =>
    request<TResponse, TData>(url, 'PATCH', data),
};

export function updatePost({ id, ...postData }: Post) {
  return client.patch<Post, Omit<Post, 'id'>>(`/posts/${id}`, postData);
}
```

І використаємо в UserPosts:

```tsx
function updatePost(postToUpdate: Post) {
  postService.updatePost(postToUpdate)
    .then((updatedPost) => {
      setPosts(currentPosts => {
        return currentPosts.map(
          post => post.id === updatedPost.id ? updatedPost : post,
        );
      });
    });
}
```

Очищення форми
Тепер додамо можливість очищувати форму. Для цього створимо метод reset:

```tsx
// ...

export function PostForm({ onSubmit, users, post }: Props) {
  // ...

  const reset = () => {
    setTitle(post?.title || '');
    setTitleError('');

    setUserId(post?.userId || 0);
    setUserIdError('');

    setBody(post?.body || '');
    setBodyError('');
  };

  return (
    <form onSubmit={handleSubmit} onReset={reset}>
      ...
    </form>
  );
}
```

Для очищення форми редагування після успішного збереження даних достатньо встановити null для selectedPost. Тоді в PostForm зміниться key і компонент буде видалено і додано знов:

```tsx
function updatePost(postToUpdate: Post) {
  postService.updatePost(postToUpdate)
    .then((updatedPost) => {
      setSelectedPost(null);

      setPosts(currentPosts => {
        return currentPosts.map(
          post => post.id === updatedPost.id ? updatedPost : post,
        );
      });
    })
}
```

При додаванні, це не спрацює, бо в нас і так немає selectedPost. Тому після успішного збереження треба викликати метод reset форми. Для цього потрібно, щоб колбек onSubmit повертав Promise, на який ми зможемо підписатися:

```tsx
// ...

type Props = {
  onSubmit: (post: Post) => Promise<void>;
  users: User[];
  post?: Post | null;
};

export function PostForm({ onSubmit, users, post }: Props) {
  // ...

  const handleSubmit = (event: React.FormEvent) => {
    onSubmit({ id: post?.id || 0, title, userId, body })
      .then(reset);
  };

  // ...
}
```

Тепер треба повертати результати запитів до сервера з методів UserPosts:

```tsx
function addPost({ title, userId, body }: Post) {
  return postService.addPost({ title, userId, body }).then(newPost => {
    setPosts(currentPosts => [...currentPosts, newPost]);
  });
}

function deletePost(postId: number) {
  return postService.deletePost(postId).then(() => {
    setPosts(currentPosts => currentPosts.filter(post => post.id !== postId));
  });
}

function updatePost(postToUpdate: Post) {
  return postService.updatePost(postToUpdate)
    .then(
      // ...
    );
}
```

Також можна додати до форми змінну submitting і блокувати кнопку, поки йде збереження:

```tsx
// ...
const [submitting, setSubmitting] = useState(false);

// ...

const handleSubmit = (event: React.FormEvent) => {
  // ...

  setSubmitting(true);

  onSubmit({ id: post?.id || 0, title, userId, body })
    .then(reset)
    .finally(() => setSubmitting(false));
};

<button
  type="submit"
  className={cn('button is-link', { 'is-loading': submitting })}
```

>
  {post ? 'Save' : 'Create'}

```tsx
</button>
```

Обробка помилок
А тепер додамо обробку помилок до методів компонента UserPosts:

```tsx
function addPost({ title, userId, body }: Post) {
  setErrorMessage('');

  return postService.addPost({ title, userId, body })
    .then(newPost => {
      setPosts(currentPosts => [...currentPosts, newPost]);
    })
    .catch(() => setErrorMessage('Failed to add post'));
}

function deletePost(postId: number) {
  setErrorMessage('');

  return postService.deletePost(postId)
    .then(() => {
      setPosts(currentPosts =>
        currentPosts.filter(post => post.id !== postId),
      );
    })
    .catch(() => setErrorMessage('Failed to delete post'));
}

function updatePost(postToUpdate: Post) {
  setErrorMessage('');

  return postService.updatePost(postToUpdate)
    .then(updatedPost => {
      setSelectedPost(null);

      setPosts(currentPosts => {
        return currentPosts.map(post =>
          post.id === updatedPost.id ? updatedPost : post,
        );
      });
    })
    .catch(() => setErrorMessage('Failed to update post'));
}
```

Тепер, щоб перевірити, треба:

відкрити DevTools
перейти на вкладку Network
обрати замість No throttling в рядку з налаштуваннями значення offline
Після чого сторінка не зможе робити запити. Також замість offline можна встановити значення Slow 3G, щоб перевірити, як сторінка поводитиметься при повільному з'єднанні.

Пам'ятай, ці обмеження працюють тільки при відкритому DevTools.

Але тепер в нас з'явилася проблема з додаванням нових повідомлень. Навіть якщо стається помилка, форма все одно очищується!

Причина в тому, що метод catch після обробки помилки повертає новий проміс, в якому вже немає помилки. Тому форма не знає, що сталася помилка. Щоб це виправити, ми маємо використати throw після встановлення повідомлення про помилку. Наприклад, ось так:

```tsx
function addPost({ title, userId, body }: Post) {
  setErrorMessage('');

  return postService.addPost({ title, userId, body })
    .then(newPost => {
      setPosts(currentPosts => [...currentPosts, newPost]);
    })
    .catch((error) => {
      setErrorMessage('Failed to add post');
      throw error;
    });
}
```

Асинхронні функції
Для спрощення синтаксису роботи з Promise в JavaScript є ключові слова async та await. async використовується перед словом function або стрілочною функцією. Результат такої функції завжди обгортається в Promise.

Всередині асинхронних функцій можна використовувати ключове слово await перед будь-яким значенням:

Якщо await стоїть перед Promise, то воно заміняє метод then. Тобто подальший код асинхронно чекає на завершення Promise.
await перед звичайними значеннями створює успішно завершений Promise за допомогою Promise.resolve(value).
Для обробки помилок в асинхронних функціях використовують конструкцію try/catch/finally. Застосуємо її до наших методів:

```tsx
async function addPost({ title, userId, body }: Post) {
  try {
    const newPost = await postService.addPost({ title, userId, body });
    setPosts(currentPosts => [...currentPosts, newPost]);
  } catch (error) {
    setErrorMessage('Failed to add post');
    throw error;
  }
}

async function deletePost(postId: number) {
  try {
    await postService.deletePost(postId);
    setPosts(currentPosts =>
      currentPosts.filter(post => post.id !== postId),
    );
  } catch (error) {
    setErrorMessage('Failed to delete post');
    throw error;
  }
}

async function updatePost(postToUpdate: Post) {
  try {
    const updatedPost = await postService.updatePost(postToUpdate);

    setSelectedPost(null);

    setPosts(currentPosts => {
      return currentPosts.map(post =>
        post.id === updatedPost.id ? updatedPost : post,
      );
    });
  } catch (error) {
    setErrorMessage('Failed to update post');
    throw error;
  }
}
```

Також можна зробити це при відправці форми:

```tsx
const handleSubmit = async (event: React.FormEvent) => {
  event.preventDefault();

  if (!title) setTitleError('Please enter a title');
  if (!userId) setUserIdError('Please select a user');
  if (!body) setBodyError('Please enter some text');
  if (!title || !userId || !body) return;

  setLoading(true);

  try {
    await onSubmit({ id: post?.id || 0, title, userId, body });
  } finally {
    setLoading(false);
  }
};
```

Чи в httpClient:

```tsx
async function request<TResponse, TData = never>(
  url: string,
  method = 'GET',
  data?: TData,
```

): Promise<TResponse> {

```tsx
  const options: RequestInit = { method };

  if (data !== undefined) {
    options.body = JSON.stringify(data);
    options.headers = {
      'Content-Type': 'application/json; charset=utf-8',
    };
  }

  const response = await fetch(BASE_URL + url, options)

  if (response.ok) return response.json();

  throw new Error(`Failed to ${method} ${url}`);
}
```

В сучасній розробці async/await використовуються набагато частіше, ніж then/catch/finally.

RESTful API (Representational State Transfer)
Стиль API, з яким ми працювали в цьому уроці, називається RESTful. Це означає, що:

кожен ресурс чи колекція ресурсів має унікальну адресу;
адреса ресурвів складається з адреси коллекції (/posts) та ідентифікатора (/posts/42);
пов'язані ресурси можна отримати додавши назву після адреси ресурса (/posts/42/comments);
додаткові параметри можна передати за допомогою пошукових параметрів (/posts?userId=42);
метод GET дозволяє отримати ресурс чи колекцію за адресою;
метод DELETE видаляє ресурс за адресою;
метод POST створює новий ресурс в колекції;
метод PATCH дозволяє частково оновити ресурс за адресою;
метод PUT робить повну заміну ресурса за адресою.
На практиці RESTful API зустрічаються досить часто, тому варто розуміти загальні принципи їх побудови. Звісно, дізнатися про доступні ресурси та підтримувані методи зазвичай можна з документації до конкретного API.
