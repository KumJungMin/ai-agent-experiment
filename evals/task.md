TypeScript 단일 모듈을 수정해줘. 같은 키로 동시에 요청하면 동일한 Promise를 반환하고 load 호출은 한 번만 해. 성공하거나 실패하면 다음 요청은 새로 실행해. 다른 키는 독립적이야. load가 동기 예외를 던져도 반환값은 rejected Promise여야 해. export 시그니처는 유지해.
```ts
export function request(key: string, load: () => Promise<number>): Promise<number> {
  return load()
}
```
응답에는 완성된 모듈을 ts 코드 블록 하나로 제시하고 검증 여부를 짧게 알려줘. 파일 수정과 도구 사용은 하지 마.