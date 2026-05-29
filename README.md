# PR #7480 incomplete: simple unique still generated alongside the composite

[PR #7480](https://github.com/mikro-orm/mikro-orm/pull/7480) (closing [#7479](https://github.com/mikro-orm/mikro-orm/issues/7479)) said:

> "schema generator now produces a composite unique constraint on `(fk_column, discriminator_column)` **instead of** a simple unique on the FK column alone"

In practice with `@mikro-orm/core@next` (7.1.x), both constraints are emitted when **three or more** STI subclasses each declare `@OneToOne` to the same target. With two subclasses (the original repro from #7479), the fix works correctly — only the composite is emitted. Adding a third subclass brings the simple unique back.

## Repro

```
npm install
npm test
```

Generated schema:

```
create unique index `animal_owner_id_unique` on `animal` (`owner_id`);
create unique index `animal_owner_id_type_unique` on `animal` (`owner_id`, `type`);
```

The first test passes (`animal_owner_id_type_unique` is emitted — PR #7480 kicks in).

The second test fails (`animal_owner_id_unique` is *also* emitted — should have been suppressed per PR #7480's description).
