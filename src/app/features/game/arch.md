# Arch

***
директории
- components (ui)
- - ground (поле, threeJS отображение поля)
- entities (сущности)
- - cell.entity - клетка (положение, в основе корректная отрисовка)
- - connection.entity - ребра между клетками (отрисовка, создание физической модели, коллизия)
- - hero.entity - герой (текущая привязка к cell, атака, кол-во шагов, внутреннее состояние)
- - - heroes - конкретный герой
- - - base-deck - базовый класс колоды у героя
- - - base-fighter - базовый класс бойца (не обязательно герой, возможно для его напарников)
- - - base-hero - базовый класс героя
- - - [hero]
- - - - deck
- - - - hero
- - - - sidekicks?
- - - factory - фабрика героев по ключу
- - soon
- - model.entity - модель (подгрузка 3D ассета, установка базовых значений)
- models
- - board.manager - UI, поле, переходы между клетками, рендер поля (use hero/factory, cell, connection, model)
- - game.manager - Logic, очередность хода, поочередное передвижение (payload: game.manager)
- - interaction.manager - Util, Raycaster
- - lightning.manager - UI, свет
***

***

***
