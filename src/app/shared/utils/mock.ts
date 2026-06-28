export function mockApi<T>(data: T) {
  return new Promise<T>((resolve) => {
    resolve(data);
  });
}
