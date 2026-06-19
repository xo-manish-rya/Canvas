export const typeDefs = `#graphql

//?   TYPES

type Folder {
    id: ID!
    name: String!
    color: String
    canvases: [Canvas!]!
    createdAt: String!
    updatedAt: String!
}

type Canvas{
    id: ID!
    title: String!
    content: String!
    thumbnail: String
    isFavorite: Boolean!
    userId: String!
    folderId: String
    folder: Folder
    version: Int!
    isPublic: Boolean!
    tags: [String!]!
    lastOpened: String!
    createdAt: String!
    updatedAt: String!
}

type CanvasVersion {
    id: ID!
    canvasID: String!
    versionNumber: Int!
    content: String
    createdAt: String!
}

//?   QUERY

type Query {    
    //? Canvases
    canvases(folderId: String, isFavorite: Boolean, search: String): [Canvas!]!
    canvas(id: ID!): Canvas
    recentCanvases(limit: Int): [Canvas!]!

    //? Folders
    folders: [Folder!]!
    folder(id: ID!): Folder

    //? Versions
    CanvasVersions(canvasID: ID!): [CanvasVersion!]!

    //?  Statistics
    stats: Stats!
}

type Stats{
    totalCanvases: Int!
    totalFolders: Int!
    recentActivity: Int!
}

//?  MUTATIONS

type Mutation{
    
    //? Canvas Operations
    createCanvas(
        title: String
        content: String!
        folderID: String
        thumbnail: String
        createdBy: String
    ): Canvas!

    updateCanvas(
        id: ID!
        title: String
        content: String
        thumbnail: String
        isFavorite: Boolean
        folderID: String
        tags: [String!]
    ): Canvas!

    deleteCanvas(id: ID!): Canvas!

    dublicateCanvas(id: ID!, createdBy: String): Canvas!

    //? Folder Operations
    createFolder(name: String!, color: String): Folder!

    updateFolder(id: ID!, name: String, color: String): Folder!

    deleteFolder(id: ID!): Folder!

    //? Move canvas to folder
    moveCanvasToFolder(canvasID: ID!, folderID: ID!): Canvas!

    //? Version Operations)
    createVersion(canvasID: ID!, createdBy: String): CanvasVersion!

    restoreVersion(canvasID: ID!, versionNumber: Int!): Canvas!

    //?  SHARING (future)
    shareCanvas(canvasId: ID!, email: String!, permission: String!): Boolean!
}

`;
