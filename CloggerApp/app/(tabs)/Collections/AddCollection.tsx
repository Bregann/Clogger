import { useAddCollection } from '@/hooks/Collections/useAddCollection'
import addEditCollectionStyles from '@/styles/addEditCollectionStyles'
import globalStyles from '@/styles/globalStyles'
import { useFocusEffect } from 'expo-router'
import React, { useCallback, useState } from 'react'
import { Text, ScrollView } from 'react-native'
import { Button, TextInput } from 'react-native-paper'

export default function AddEditCollection (): React.JSX.Element {
  const [collectionName, setCollectionName] = useState('')
  const [collectionDescription, setCollectionDescription] = useState('')
  const [customFieldNames, setCustomFieldNames] = useState<string[]>([])

  const addCollectionMutation = useAddCollection()

  useFocusEffect(
    useCallback(() => {
      return (): void => {
        setCollectionName('')
        setCollectionDescription('')
        setCustomFieldNames([])
        addCollectionMutation.reset()
      }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])
  )

  const addNewCollection = (): void => {
    const dto = {
      collectionName,
      collectionDescription,
      customFieldNames
    }

    // mutate, not mutateAsync: a failure shows below the button rather than being an unhandled rejection
    addCollectionMutation.mutate(dto)
  }

  return (
    <ScrollView contentContainerStyle={globalStyles.scrollContainer} keyboardShouldPersistTaps={'always'}>
      <Text style={globalStyles.headerText}>Add New Collection</Text>
      <Text style={globalStyles.subheaderText}>Add a new collection to your list</Text>

      <TextInput
        mode="outlined"
        label="Collection Name"
        accessibilityLabel="Collection Name"
        style={addEditCollectionStyles.textInput}
        value={collectionName}
        onChangeText={(text) => { setCollectionName(text) }}
      />
      <TextInput
        mode="outlined"
        label="Collection Description"
        accessibilityLabel="Collection Description"
        style={addEditCollectionStyles.textInput}
        value={collectionDescription}
        onChangeText={(text) => { setCollectionDescription(text) }}
      />

      <Text style={addEditCollectionStyles.collectionItemPropertiesHeaderText}>Collection item properties</Text>
      <Text style={addEditCollectionStyles.collectionItemPropertiesSubheaderText}>Below you can add custom collection item properties. By default items will only have a name, added added, date modified and notes</Text>

      {/* Add in the id's as -1 as they will be set by the API, it knows that -1 is a new id */}
      <Button mode="contained" onPress={() => { setCustomFieldNames([...customFieldNames, '']) }}>Add property</Button>
      {customFieldNames.map((field, index) => (
        <TextInput
          key={index}
          mode="outlined"
          label={`Property ${index + 1}`}
          accessibilityLabel={`Property ${index + 1}`}
          style={addEditCollectionStyles.textInput}
          value={field}
          onChangeText={(text) => {
            const updatedCustomFieldNames = customFieldNames.map((name, i) => {
              if (i === index) {
                return text
              }

              return name
            })

            setCustomFieldNames(updatedCustomFieldNames)
          }}
        />
      ))}

      <Button
        mode="contained"
        style={{ marginTop: 20 }}
        disabled={
          addCollectionMutation.isPending ||
          collectionName === '' ||
          collectionDescription === '' ||
          (customFieldNames.length > 0 && customFieldNames.find((field) => field === '') !== undefined)
        }
        onPress={addNewCollection}
        >
          Add Collection
      </Button>
      <Text style={{ color: 'red' }}>{addCollectionMutation.error?.message}</Text>
    </ScrollView>
  )
}