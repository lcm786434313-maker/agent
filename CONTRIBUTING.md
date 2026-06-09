# Contributing

Thanks for helping improve Tech Content Agent.

## Local Setup

```bash
npm install
npm test
npm run demo
```

## Contribution Focus

- Keep the workflow explainable.
- Prefer small platform-specific modules over one giant prompt.
- Add tests when changing diagnosis, platform rendering, or quality checks.
- Do not commit `.env` or API keys.

## Pull Request Checklist

- Tests pass with `npm test`.
- README examples still work.
- New platform outputs include a quality check.
- Prompt changes avoid unverifiable claims and fake metrics.
